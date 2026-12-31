"""Builds every network of network-labs.json for real, and types the same lines there.

    sudo apt install frr openvswitch-switch iproute2 traceroute && sudo python3 tests/unit/real/network.py

Computers are network namespaces, switches are Open vSwitch, and routers run FRR.
It writes network-answers.json. network-real.test.ts then compares our own network with it.
"""
import json, pathlib, re, shutil, subprocess, sys, time

here = pathlib.Path(__file__).parent
labs = json.loads((here / "network-labs.json").read_text())
FRR = "/usr/lib/frr"
only = sys.argv[1] if len(sys.argv) > 1 else ""


def sh(line, check=True, quiet=False):
    run = subprocess.run(line, shell=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    if check and run.returncode and not quiet:
        sys.exit(f"{line}\n{run.stdout}")
    return run.stdout, run.returncode


def clean(lab):
    for name, device in lab["devices"].items():
        sh(f"ip netns pids {name} 2>/dev/null | xargs -r kill -9; ip netns del {name}", False)
        sh(f"ovs-vsctl --if-exists del-br {name}; ovs-vsctl list-br | grep '^{name}-' | xargs -r -n1 ovs-vsctl del-br", False)
        for wire in re.findall(rf"^\d+: ({name}-[^@:]+|t\d+[ab])[@:]", sh("ip -o link", False)[0], flags=re.M):
            sh(f"ip link del {wire}", False)


def switches():
    """Open vSwitch without a kernel module: all switches live in one program."""
    if sh("ovs-vsctl show", False)[1]:
        sh("mkdir -p /etc/openvswitch /var/run/openvswitch")
        sh("[ -f /etc/openvswitch/conf.db ] || ovsdb-tool create /etc/openvswitch/conf.db /usr/share/openvswitch/vswitch.ovsschema")
        sh("ovsdb-server --remote=punix:/var/run/openvswitch/db.sock --detach --pidfile --log-file && ovs-vsctl --no-wait init")
        sh("ovs-vswitchd --detach --pidfile --log-file")


def new_switch(name):
    sh(f"ovs-vsctl add-br {name} -- set bridge {name} datapath_type=netdev")
    # A switch with the normal job: learn, and send on.
    sh(f"ip link set {name} up", False)


def vlan_door(device, port):
    """eth0.10 on a router. This kernel may not know vlans, so a small switch inside the router does it."""
    cable, vlan = port.split(".")
    inner = f"{device}-{cable}"
    if sh(f"ovs-vsctl br-exists {inner}", False)[1]:
        new_switch(inner)
        sh(f"ip -n {device} link set {cable} netns 1 name {inner}-c 2>/dev/null || ip netns exec {device} ip link set {cable} netns 1 name {inner}-c")
        sh(f"ip link set {inner}-c up; ovs-vsctl add-port {inner} {inner}-c")
    door = f"{device}{vlan}"
    sh(f"ovs-vsctl add-port {inner} {door} tag={vlan} -- set interface {door} type=internal")
    sh(f"ip link set {door} netns {device} name {port}; ip -n {device} link set {port} up")


def build(lab):
    clean(lab)
    count = 0
    for name, device in lab["devices"].items():
        if device["kind"] == "switch":
            new_switch(name)
        else:
            sh(f"ip netns add {name}; ip -n {name} link set lo up")
    for a, b in lab["cables"]:
        (x, p), (y, q) = a.split(), b.split()
        count += 1
        sh(f"ip link add t{count}a type veth peer name t{count}b")
        for end, (dev, port) in (("a", (x, p)), ("b", (y, q))):
            if lab["devices"][dev]["kind"] == "switch":
                wire = f"{dev}-{port.replace('/', '-')}"
                sh(f"ip link set t{count}{end} name {wire}; ip link set {wire} up")
                continue
            sh(f"ip link set t{count}{end} netns {dev}; ip -n {dev} link set t{count}{end} name {port}; ip -n {dev} link set {port} up")
    for name, device in lab["devices"].items():
        for port, what in device["ports"].items():
            if device["kind"] == "switch":
                wire = f"{name}-{port.replace('/', '-')}"
                if sh(f"ip link show {wire}", False)[1]:
                    continue
                if what["mode"] == "access":
                    sh(f"ovs-vsctl add-port {name} {wire} tag={what['vlan']}")
                else:
                    native = what.get("native", 1)
                    allowed = ",".join(map(str, what.get("allowed", [1] + device["vlans"])))
                    sh(f"ovs-vsctl add-port {name} {wire} vlan_mode=native-untagged tag={native} trunks={allowed}")
                continue
            if "." in port:
                vlan_door(name, port)
            for address in what:
                sh(f"ip -n {name} addr add {address} dev {port}")
        if device.get("gateway"):
            sh(f"ip -n {name} route add default via {device['gateway']}")
        if device["kind"] == "router":
            sh(f"ip netns exec {name} sysctl -qw net.ipv4.ip_forward=1 net.ipv4.conf.all.rp_filter=0 net.ipv4.conf.default.rp_filter=0 net.ipv4.icmp_ratelimit=0")
            if lab["name"].startswith("vlans"):
                continue
            etc, run = pathlib.Path(f"/etc/frr/{name}"), pathlib.Path(f"/var/run/frr/{name}")
            for folder in (etc, run):
                shutil.rmtree(folder, ignore_errors=True)
                folder.mkdir(parents=True)
            fast = "".join(f"interface {p}\n ip ospf network point-to-point\n ip ospf hello-interval 1\n ip ospf dead-interval 3\n!\n" for p in device["ports"])
            (etc / "zebra.conf").write_text(f"hostname {name}\n")
            (etc / "ospfd.conf").write_text(f"hostname {name}\n{fast}")
            (etc / "vtysh.conf").write_text("service integrated-vtysh-config\n")
            sh(f"chown -R frr:frr {etc} {run}")
            for daemon in ("zebra", "staticd", "ospfd", "bgpd"):
                conf = etc / ("ospfd.conf" if daemon == "ospfd" else "zebra.conf")
                sh(f"ip netns exec {name} {FRR}/{daemon} -d -F datacenter -N {name} -f {conf} 2>/dev/null")
    time.sleep(1.5)


def look(lab):
    """What all routers know now. When it stops changing, they have finished talking."""
    text = ""
    for name, device in lab["devices"].items():
        if device["kind"] == "router":
            for what in ("show ip route", "show ip ospf neighbor", "show bgp summary", "show ip bgp"):
                text += vtysh(name, [what])[0]
    return re.sub(r"\d+:\d+:\d+|\b[\d.]+[hms][\dhms.]*|\s+\d+\s+\d+\s+\d+\s+0\s+0|\s\d+\s+\d+\s+\d+$", "", text, flags=re.M)


def vtysh(name, lines):
    words = " ".join(f"-c '{line}'" for line in lines)
    return sh(f"ip netns exec {name} vtysh -N {name} {words}", False)


def settle(lab):
    time.sleep(3)
    old, calm = "", 0
    for _ in range(40):
        new = look(lab)
        calm = calm + 1 if new == old else 0
        if calm >= 4:
            return
        old = new
        time.sleep(1.5)


target = here / "network-answers.json"
switches()
answers = json.loads(target.read_text()) if only and target.exists() else {}
for lab in labs:
    if only and only not in lab["name"]:
        continue
    build(lab)
    out = []
    changed = True
    for device, line in lab["lines"]:
        kind = lab["devices"][device]["kind"]
        if isinstance(line, list):
            text, code = vtysh(device, line)
            settle(lab)
        elif kind == "router":
            text, code = vtysh(device, [line])
        elif line.startswith("reach "):
            text, code = "", sh(f"ip netns exec {device} ping -c 1 -W 0.4 {line[6:]}", False)[1]
        else:
            text, code = sh(f"ip netns exec {device} {line.replace('ping -c 1', 'ping -c 1 -W 4').replace('-q 1', '-q 1 -w 1 -m 8')}", False)
        out.append([text, code])
    answers[lab["name"]] = out
    clean(lab)
    print(lab["name"], len(out), flush=True)
    target.write_text(json.dumps(answers, indent=1) + "\n")
