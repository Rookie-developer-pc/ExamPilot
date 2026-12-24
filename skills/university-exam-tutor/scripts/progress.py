"""Local study log. Python 3.9+, standard library only. One new file per attempt."""
import argparse
import json
import sys
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

RESULTS = ("错", "部分", "提示后对", "独立对", "变式独立对", "看答案", "跳过")


def clean(value):
    value = value.strip()
    if not value:
        raise argparse.ArgumentTypeError("不能为空")
    return value


def main():
    cli = argparse.ArgumentParser(description="每题独立记录，按课程和考点查看。")
    cli.add_argument("folder", type=Path, help="本地学习记录目录")
    cli.add_argument("course", type=clean, help="课程名，可附学期")
    cmd = cli.add_subparsers(dest="action", required=True)
    record = cmd.add_parser("add")
    record.add_argument("topic", type=clean)
    record.add_argument("result", choices=RESULTS)
    record.add_argument("note", type=clean, help="题号、首个错因或下次练习动作")
    cmd.add_parser("show")
    args = cli.parse_args()
    if args.action == "add":
        args.folder.mkdir(parents=True, exist_ok=True)
        now = datetime.now(timezone.utc)
        event = {"course": args.course, "topic": args.topic, "result": args.result,
                 "note": args.note, "utc": now.isoformat()}
        path = args.folder / ("attempt-" + now.strftime("%Y%m%dT%H%M%S%f") +
                              "-" + uuid4().hex + ".json")
        with path.open("x", encoding="utf-8") as out:
            json.dump(event, out, ensure_ascii=False)
        print(path)
        return

    if not args.folder.is_dir():
        cli.error("记录目录不存在，请核对路径")
    history = defaultdict(list)
    for path in sorted(args.folder.glob("attempt-*.json")):
        try:
            item = json.loads(path.read_text(encoding="utf-8"))
            if not isinstance(item, dict) or not all(
                isinstance(item.get(k), str) and item[k].strip()
                for k in ("course", "topic", "result", "note", "utc")
            ) or item["result"] not in RESULTS:
                raise ValueError("记录字段不完整或状态异常")
            if item["course"] == args.course:
                history[item["topic"]].append(item)
        except (OSError, ValueError) as error:
            cli.error(f"请核对 {path.name}，未生成不完整汇总。{error}")
    output = []
    for topic, events in history.items():
        events.sort(key=lambda row: row["utc"])
        last = events[-1]
        unresolved = None
        for item in events:
            if item["result"] in ("错", "部分", "提示后对"):
                unresolved = item["note"]
            elif item["result"] == "变式独立对":
                unresolved = None
        output.append({"考点": topic, "记录数": len(events), "最近": last["result"],
                       "最近备注": last["note"], "最近UTC": last["utc"],
                       "待变式复测": unresolved,
                       "独立答对次数": sum(e["result"] in ("独立对", "变式独立对")
                                         for e in events)})
    print(json.dumps({"课程": args.course, "考点记录": output}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    main()
