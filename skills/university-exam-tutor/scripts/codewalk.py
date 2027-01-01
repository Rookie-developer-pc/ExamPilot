"""Package C source or a manually checked trace into a standalone lesson. No student code execution."""
import argparse
import base64
import json
from pathlib import Path


def package(src, dest, values):
    if src.stat().st_size > 1_000_000:
        raise ValueError('输入文件不能超过 1 MB')
    raw = src.read_text(encoding='utf-8-sig')
    if src.suffix.lower() == '.json':
        payload = json.loads(raw)
        if not isinstance(payload, dict) or not isinstance(payload.get('frames'), list) or not payload['frames']:
            raise ValueError('需要非空的 frames 数组')
        if values:
            raise ValueError('JSON 推演已指定状态，不能追加输入')
    else:
        payload = {'source': raw, 'input': values}
    source = payload.get('source')
    if not isinstance(source, str) or not source.strip() or len(source) > 16000:
        raise ValueError('需要 1 至 16000 字符的 source')
    for f in payload.get('frames', []):
        if not (isinstance(f, dict) and type(f.get('line')) is int and 1 <= f['line'] <= source.count('\n')+1
                and isinstance(f.get('state'), dict) and isinstance(f.get('why'), str) and f['why'].strip()):
            raise ValueError('检查每一帧的 line、state 与 why')
    template = (Path(__file__).resolve().parents[1] / 'references' / 'code.html').read_bytes()
    marker = b'__EXAMPILOT_DATA__'
    if template.count(marker) != 1:
        raise ValueError('请检查播放器模板')
    encoded = json.dumps(payload, ensure_ascii=False, allow_nan=False, separators=(',', ':')).encode('utf8')
    if len(encoded) > 1_000_000:
        raise ValueError('请缩短推演')
    with dest.open('xb') as out:
        out.write(template.replace(marker, base64.b64encode(encoded)))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--input', default='')
    args = parser.parse_args()
    if args.output.suffix.lower() != '.html':
        parser.error('输出文件名应以 .html 结尾')
    package(args.source, args.output, args.input)
    print('已打包。打开 HTML 检查推演结果。')
