"""Render seven original, eight-bar orchestral ceremonies with GeneralUser GS.
Usage: python scripts/render-realm-scores.py --synth PATH --soundfont PATH --ffmpeg PATH
The SoundFont and renderer are development tools, not shipped with the game.
"""
import argparse, hashlib, json, math, struct, subprocess
from pathlib import Path

parser=argparse.ArgumentParser()
for name in ('synth','soundfont','ffmpeg'): parser.add_argument('--'+name,required=True)
args=parser.parse_args()
root=Path(__file__).resolve().parents[1]; scratch=root/'.qa/realm-score'; out=root/'public/audio/realm-mastery'
scratch.mkdir(parents=True,exist_ok=True);out.mkdir(parents=True,exist_ok=True)
TPQ=480; BPM=90; BAR=1920

def vlq(value):
    data=[value&127];value>>=7
    while value:data.insert(0,(value&127)|128);value>>=7
    return bytes(data)

def track(events):
    data=bytearray();previous=0
    for tick,event in sorted(events,key=lambda e:e[0]):data+=vlq(tick-previous)+event;previous=tick
    data+=b'\0\xff\x2f\0';return b'MTrk'+struct.pack('>I',len(data))+data

def create_score(realm):
    # D major, E dorian, A lydian, C mixolydian, F major, D minor, E minor.
    roots=[50,52,57,48,53,50,52];minor=realm in (2,6,7);rootnote=roots[realm-1]
    chords=([[0,3,7,14],[-2,2,5,12],[-5,0,3,10],[-5,2,7,12],[0,4,7,14],[-5,0,4,9],[2,7,11,14],[0,4,7,14]] if minor else
            [[0,4,7,14],[-3,0,4,7],[-5,0,4,9],[-5,2,7,12],[0,4,7,14],[-5,0,4,9],[2,7,11,14],[0,4,7,14]])
    motifs=[[7,9,12,16,14,12],[7,10,14,15,14,12],[7,11,14,19,16,14],[4,7,12,14,16,12],[12,16,19,21,19,16],[0,7,10,14,15,12],[7,14,15,19,16,12]]
    events=[(0,b'\xff\x51\x03'+int(60000000/BPM).to_bytes(3,'big')),(BAR*9,b'\xff\x01\x00')]
    programs=[48,49,42,60,73,46,8,52,47];pans=[36,91,43,69,96,23,102,64,58]
    for ch,program in enumerate(programs):
        events += [(0,bytes([0xc0|ch,program])),(0,bytes([0xb0|ch,10,pans[ch]])),(0,bytes([0xb0|ch,91,84])),(0,bytes([0xb0|ch,7,[91,76,80,84,65,76,64,53,85][ch]]))]
    def note(ch,key,start,duration,velocity):
        events.extend([(max(0,int(start)),bytes([0x90|ch,max(0,min(127,key)),max(1,min(127,int(velocity)))])),(int(start+duration),bytes([0x80|ch,max(0,min(127,key)),0]))])
    for beat in range(36):
        # A single expressive rise, with the full orchestra opening at the seal.
        expression=35+min(beat,16)*3.7 if beat<=16 else 94-(beat-16)*2.7
        for ch in (0,1,2,3,7):events.append((beat*TPQ,bytes([0xb0|ch,11,int(max(26,min(115,expression)))])))
    for bar,chord in enumerate(chords):
        at=bar*BAR; velocity=[40,47,55,65,95,77,67,52][bar]
        duration=BAR+80 if bar<7 else BAR+TPQ*2
        for i,tone in enumerate(chord):
            note(0,rootnote+12+tone,at+i*9,duration,velocity-i*2)
            if bar>=2:note(1,rootnote+24+tone,at+35+i*7,duration,velocity*.65)
        note(2,rootnote+chord[0]-12,at,BAR+30,velocity*.8)
        if bar>=3:
            for tone in chord[:3]:note(7,rootnote+12+tone,at+30,BAR+120,velocity*.47)
        # Harp figures grow from sparse falling pearls into an ascending tide.
        for step in range(8 if bar<3 else 16):
            tone=chord[(step+(realm%3))%4];octave=12+(step//4%2)*12
            note(5,rootnote+tone+octave,at+step*(BAR/(8 if bar<3 else 16)),TPQ*.8,velocity*.48+(step%4)*2)
        if realm in (2,3,5,7):
            for step in range(4):note(6,rootnote+24+chord[(step+realm)%4],at+step*TPQ+70,TPQ*1.3,velocity*.36)
        if bar in (1,2,4,5,6):
            for step in range(3):
                tone=motifs[realm-1][(bar+step)%6];channel=4 if bar<3 or realm==5 else 3
                note(channel,rootnote+12+tone,at+step*TPQ*1.25,TPQ*1.18,velocity*.8)
        if bar in (3,4,6):
            for tone in chord[:3]:note(3,rootnote+tone,at,TPQ*(3.9 if bar==4 else 2.4),velocity*.8)
    # Timpani roll into bar five, a cymbal bloom, and a long resolved tonic.
    for i in range(14):note(8,rootnote-12,BAR*4-TPQ*1.7+i*TPQ*.12,TPQ*.18,28+i*3)
    note(9,49,BAR*4,TPQ*4,53 if realm!=6 else 68)
    note(8,rootnote-12,BAR*4,TPQ*2,88)
    return b'MThd'+struct.pack('>IHHH',6,0,1,TPQ)+track(events)

assets={}
for realm in range(1,8):
    midi=scratch/f'realm-{realm}.mid';wav=scratch/f'realm-{realm}.wav';mp3=scratch/f'realm-{realm}.mp3'
    midi.write_bytes(create_score(realm))
    subprocess.run([args.synth,'-ni','-g','.55','-r','44100','-o','synth.reverb.room-size=.83','-o','synth.reverb.damp=.32','-o','synth.reverb.level=.43','-F',str(wav),args.soundfont,str(midi)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
    subprocess.run([args.ffmpeg,'-y','-v','error','-i',str(wav),'-t','24','-af','afade=t=in:d=1.2,afade=t=out:st=20.5:d=3.5,loudnorm=I=-21:TP=-1.8:LRA=10','-codec:a','libmp3lame','-b:a','160k',str(mp3)],check=True)
    digest=hashlib.sha256(mp3.read_bytes()).hexdigest()[:12];name=f'realm-{realm}-{digest}.mp3';(out/name).write_bytes(mp3.read_bytes());assets[realm]='/audio/realm-mastery/'+name
    print(f'Rendered realm {realm}: {name}',flush=True)
(root/'src/data/RealmScoreAssets.js').write_text('// Generated by scripts/render-realm-scores.py\nexport const REALM_SCORE_ASSETS='+json.dumps(assets,indent=2)+';\n',encoding='utf-8')
