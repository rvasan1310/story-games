/** The cheat sheet: [something to type, what it does, when you would use it]. */
import type { Examples } from '../../types';

export const examples: Examples = {
  layers: [
    '',
    'A page does not load, but ping works. So the first three floors are fine, and you look higher.',
    'Something is broken, and you do not know where to begin.',
  ],
  'ip link': [
    'ip link',
    'Shows eth0 and "state UP": a cable is plugged in, and there is somebody at the other end.',
    'Nothing works at all. Look at the cable before anything else.',
  ],
  'ip link set': [
    'sudo ip link set eth0 up',
    'Switches the socket eth0 on.',
    'Somebody switched it off, or a new computer has it off from the start.',
  ],
  'ip neigh': [
    'ip neigh',
    'Shows that 10.13.1.5 has the hardware address 52:54:00:13:01:05.',
    'You want to know which real device answers for an address.',
  ],
  ARP: [
    '',
    'Your laptop shouts "Who has 192.168.1.1?", and your router at home answers with its hardware address.',
    'It happens by itself, all the time. If nobody answers, the other device is not on your network.',
  ],
  'tcpdump -e': [
    'sudo tcpdump -n -e arp',
    'Shows all ARP questions and answers, with the hardware addresses in front.',
    'Two devices have the same address, and you want to find out which ones.',
  ],
  TCP: [
    '',
    'You download a file, and one piece gets lost. TCP notices, and asks for it again.',
    'Everything has to arrive: web pages, mails, files.',
  ],
  UDP: [
    '',
    'In a video call the picture jumps for a moment, and goes on. Nobody sends the old picture again.',
    'Being quick is more important than being complete.',
  ],
  'SYN, SYN-ACK, ACK': [
    '',
    '"Hello?" "Yes, hello?" "Good." After these three, two computers can talk.',
    'You read tcpdump, and want to see if a conversation has really begun.',
  ],
  'nc -zv': [
    'nc -zv 10.13.1.8 80',
    'Knocks on port 80 of 10.13.1.8, and says if it is open.',
    'A website does not load. Is anybody listening there at all?',
  ],
  RST: [
    '',
    'You knock on a port where no program listens, and get "Connection refused" at once.',
    'A quick no tells you that the computer is on, and the program is not.',
  ],
  'ss -tn': [
    'ss -tn',
    'Shows every TCP conversation of this computer, with both addresses.',
    'You want to see who is connected to your server right now.',
  ],
  dig: [
    'dig lifts.meridian.example',
    'Shows the question, the answer, and which DNS server gave it.',
    'A name leads to the wrong place, or to nothing.',
  ],
  'show interfaces status': [
    'show interfaces status',
    'Shows every port: connected, notconnect or disabled, with its name.',
    'You stand in front of a switch that you have never seen.',
  ],
  'show mac address-table': [
    'show mac address-table',
    'Shows that 52:54:00:13:0a:13 is behind port Gi0/13.',
    'You look for one device, and do not want to follow the cable by hand.',
  ],
  enable: [
    'sw1> enable\nsw1#',
    'From now on you may change things on this switch.',
    'Always first, before you go to the settings.',
  ],
  'configure terminal': [
    'sw1# configure terminal\nsw1(config)#',
    'Goes to the settings. With end you come back.',
    'You want to change something, and not only look.',
  ],
  interface: [
    'interface gi0/4',
    'Everything that you type next is for port Gi0/4.',
    'You want to change one port, and leave the others alone.',
  ],
  'no shutdown': [
    'interface gi0/4\nno shutdown',
    'Switches port Gi0/4 on.',
    'A port says "disabled". On Cisco devices, "no" in front turns a command around.',
  ],
  description: [
    'description Printer, room 212',
    'Writes a note on this port. Everybody sees it in show interfaces status.',
    'Always. In two years, somebody will be very thankful, and it may be you.',
  ],
  'interface range': [
    'interface range gi0/20 - 23\nshutdown',
    'Switches four ports off with one command.',
    'Many ports need the same setting.',
  ],
  'show running-config': [
    'show running-config',
    'Shows all settings of the switch, from top to bottom.',
    'You want to compare two switches, or check your own work.',
  ],
  'write memory': [
    'write memory',
    'Saves the settings, so that they are still there after a power cut.',
    'You are finished, and it works. People forget this one a lot.',
  ],
  vlan: [
    'vlan 20\nname guests',
    'Makes a new network with the number 20 and the name guests.',
    'Two groups should not see each other, and share the same switch.',
  ],
  'show vlan brief': [
    'show vlan brief',
    'Shows every vlan, and which ports are in it.',
    'A device cannot reach the others. Perhaps it is in the wrong one.',
  ],
  'switchport access vlan': [
    'interface gi0/3\nswitchport access vlan 20',
    'Whatever is plugged into Gi0/3 is now with the guests.',
    'You connect a computer, a printer or a camera.',
  ],
  'switchport mode trunk': [
    'interface gi0/24\nswitchport mode trunk',
    'Gi0/24 carries all vlans now, and puts a label on every packet.',
    'At the other end of the cable there is another switch, or a router.',
  ],
  'switchport trunk allowed vlan': [
    'switchport trunk allowed vlan add 30',
    'Vlan 30 may use this cable too.',
    'A vlan works on one floor and not on the next. Do not forget the word add.',
  ],
  'eth0.10': [
    'eth0.10  10.13.10.1/24',
    'A router has its own door in vlan 10, over the same cable as the others.',
    'Two vlans should talk to each other, under your rules.',
  ],
  'show spanning-tree': [
    'show spanning-tree',
    'Shows which switch is the root, and that port Gi0/23 is BLK, closed.',
    'You want to know which of two cables is used, and which one waits.',
  ],
  'spanning-tree vlan': [
    'spanning-tree vlan 1',
    'The switches look for circles now, and close one way in each.',
    'More than one switch. It is normally on, and should stay on.',
  ],
  'iw scan': [
    'sudo iw dev wlan0 scan',
    'Shows every Wi-Fi around you, its channel, and how loud it is.',
    'The Wi-Fi is slow, and you want to see who else is on your channel.',
  ],
  'channel 1, 6, 11': [
    'channel=11',
    'The neighbours use 1 and 6, so you take 11.',
    'You set up a Wi-Fi in a house with many others.',
  ],
  WPA3: [
    'wpa_key_mgmt=SAE',
    'Locks the Wi-Fi in the newest way. SAE is its technical name.',
    'Every new Wi-Fi. Old devices may need WPA2 as well.',
  ],
};
