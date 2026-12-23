#!/bin/bash
# Nhập ý tưởng → ra phim: bash tao-phim.sh "ý tưởng của bạn"
# Cần Claude Code đã đăng nhập (lệnh `claude`). Trong Claude Code thì chỉ cần gõ: /lam-phim ý tưởng
# Chọn model: MODEL=sonnet bash tao-phim.sh "ý tưởng"
cd "$(dirname "$0")"; [ -n "$1" ] || { read -rp "Ý tưởng phim: " I; set -- "$I"; }; [ -n "$1" ] || exit 1
command -v claude >/dev/null || { echo "Chưa có Claude Code: npm i -g @anthropic-ai/claude-code"; exit 1; }
exec claude ${MODEL:+--model "$MODEL"} -p "/lam-phim $*" --permission-mode acceptEdits --allowedTools "WebSearch,WebFetch,Read,Write,Edit,Glob,Grep,Bash(bash tools/*),Bash(python3 tools/*),Bash(node tools/*),Bash(bash .claude/skills/*),Bash(git add:*),Bash(git commit:*),Bash(git push:*),Bash(git status:*)"
