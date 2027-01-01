from pathlib import Path
base=Path(__file__).resolve().parent
def player():
    read=lambda name:(base/name).read_text('utf8')
    return read('player.html').replace('@@ENGINE@@',read('engine.js')).replace('@@VIEW@@',read('view.js')).encode()
target=base.parents[1]/'skills/university-exam-tutor/references/code.html'
if __name__=='__main__':
    import sys
    if '--build' in sys.argv and not target.exists():
        target.open('xb').write(player())
    assert target.read_bytes()==player(), 'Stale player. Compare the generated output before updating the tracked file.'
    print('Verified code player',len(player()))
