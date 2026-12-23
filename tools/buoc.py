"""Đang ở bước nào, làm gì tiếp: python3 tools/buoc.py <phim>. Chạy sau MỖI bước, làm đúng việc nó báo."""
import json, os, re, subprocess, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); n = sys.argv[1]; P = f'phim/{n}'; B = f'build/{n}'
sys.path.insert(0, 'tools'); import dao_dien, duyet, nguon; from duyet import ban
co = os.path.exists; T = lambda p: os.path.getmtime(p) if co(p) else 0
def tiep(k, viec, *lenh): print(f'BƯỚC {k}/9: {viec}'); [print('   ' + l) for l in lenh]; sys.exit()
if not co(f'{P}/nguon.md'): tiep(1, 'research', f'python3 tools/nguon.py {n} --mau', 'rồi tra nguồn và điền (SKILL mục "Luật research")')
j = f'{P}/phim.json'; F = json.load(open(j)) if co(j) else None
if not F and any('không có cảnh' not in e for e in nguon.kiem(n, [])[0]): tiep(1, 'research chưa đạt', f'python3 tools/nguon.py {n}')
if not co(f'{P}/kich-ban.md') or '<Tên phim>' in open(f'{P}/kich-ban.md').read(): tiep(2, 'viết kịch bản', f'python3 tools/mau.py kich-ban {n}   (nếu chưa có tệp)', 'đọc docs/cach-dao-dien.md rồi điền mọi bảng')
if not F: tiep(3, 'viết phim.json', 'python3 tools/mau.py   (chọn công thức cho từng cảnh, chép JSON, đổi nhân vật và lời)')
r = subprocess.run(['python3', 'tools/check.py', n], capture_output=True, text=True)
if r.returncode: print(r.stdout); tiep(4, 'sửa hết ❌, đọc từng ⚠️', f'python3 tools/check.py {n}')
if T(f'{B}/timeline.json') < T(j): tiep(5, 'đọc lời, đo độ dài', f'python3 tools/audio.py {n}')
thoai = any(dao_dien.noi(s) and any(dao_dien.noi(s)) for s in F['scenes']); loi = ' '.join(s.get('vo', '') for s in F['scenes']) + json.dumps({k: v.get('voice') for k, v in F['cast'].items()}, ensure_ascii=False); import hashlib; h = hashlib.md5(loi.encode()).hexdigest()
if thoai and not (co(f'{B}/nghe.txt') and open(f'{B}/nghe.txt').readline().strip() == h): tiep(6, 'cho máy nghe lại lời thoại, sửa câu NGHỜ', f'bash .claude/skills/phim-kinh-thanh/scripts/nghe-lai.sh {n}')
E = duyet.kiem(n)
if E: [print('  -', e) for e in E[:8]]; tiep(7, f'soi hình và duyệt ({len(E)} mục còn lại)', f'bash tools/soi.sh {n}', f'mở từng ảnh {B}/soi/<cảnh>.jpg, điền {P}/duyet.md, kiểm bằng: python3 tools/duyet.py {n}')
mp4 = f'{P}/{n}.mp4'; khac = not co(mp4) or (open(f'{B}/xong.txt').read() != ban(n) if co(f'{B}/xong.txt') else T(mp4) < T(j))
if khac: tiep(8, 'dựng bản đầy đủ (chạy nền)', f'bash tools/dung-phim.sh {n}', 'phim gần 3 phút: thêm MAXRATE=3800k ở đầu lệnh')
tiep(9, 'kiểm bản cuối rồi giao', f'mở {B}/bang-phim.jpg, làm mục "Soi trước khi giao" trong docs/luat-tu-gop-y.md', f'gửi {mp4}, commit, push')
