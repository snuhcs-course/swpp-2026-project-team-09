#!/usr/bin/env python3
################################################################################
# AI-generated with Claude
#
# 2026-12-03  Opus 5.5   prompted by AhnJinYoung
################################################################################
# P06-215: draws the 18 random timetables (r01..r18) of the 2026-12 test set from
# 수강신청's course list and prints each one's courses, so the draw can be repeated.
#
# Input: the course list of 2026, 2nd semester, searched with no condition on
# sugang.snu.ac.kr (강좌검색, saved as Excel, `강좌검색.xls`; not committed, 3.5 MB).
# Needs xlrd (`pip install xlrd`). Run: python3 pick.py 강좌검색.xls
#
# The draw, seed 20261204:
# 1. 18 departments without repeats from the university's 91 undergraduate
#    departments (snu.ac.kr/academics/undergraduate/colleges, 2026-12-03).
#    The rows below are that draw, with the course list's own department names
#    (물리·천문학부; 약학대학's courses carry no department, so the college).
# 2. For each, the list: undergraduate (학사), open (설강), with a weekday and time,
#    in the file's order. Up to 14 positions from 1..len(list), largest first.
# 3. Take the course at each position, skipping: a Saturday or Sunday meeting,
#    a room off the Gwanak campus (# 연건, * 평창), another section of a course
#    already taken, a time that overlaps one already taken. Stop at 15 credits.
#    Positions used up under 15 credits: fill from the top of the list.
import random
import re
import sys

import xlrd

DEPARTMENTS = [
    ('r01', '사범대학', '사회교육과'), ('r02', '인문대학', '중어중문학과'),
    ('r03', '농업생명과학대학', '산림과학부'), ('r04', '인문대학', '철학과'),
    ('r05', '자연과학대학', '물리·천문학부'), ('r06', '사회과학대학', '언론정보학과'),
    ('r07', '인문대학', '미학과'), ('r08', '사범대학', '물리교육과'),
    ('r09', '사범대학', '체육교육과'), ('r10', '농업생명과학대학', '식품·동물생명공학부'),
    ('r11', '사범대학', '지구과학교육과'), ('r12', '음악대학', '작곡과'),
    ('r13', '공과대학', '원자핵공학과'), ('r14', '인문대학', '영어영문학과'),
    ('r15', '약학대학', ''), ('r16', '인문대학', '역사학부'),
    ('r17', '생활과학대학', '식품영양학과'), ('r18', '자연과학대학', '수리과학부'),
]
# The order the positions were drawn in (both apps first), which the seed depends on.
DRAW_ORDER = ['r01', 'r04', 'r07', 'r10', 'r13', 'r16', 'r02', 'r03', 'r05',
              'r06', 'r08', 'r09', 'r11', 'r12', 'r14', 'r15', 'r17', 'r18']
# Columns of the sheet.
LEVEL, COLLEGE, DEPT, NUMBER, SECTION, NAME, CREDITS, TIMES, ROOMS, STATE = 3, 1, 2, 5, 6, 7, 9, 12, 14, 23


def meetings(text):
    found = []
    for part in text.split('/'):
        match = re.match(r'(.)\((\d+):(\d+)~(\d+):(\d+)\)', part)
        if not match:
            return None
        day, h1, m1, h2, m2 = match.groups()
        found.append((day, int(h1) * 60 + int(m1), int(h2) * 60 + int(m2)))
    return found


def skip_reason(row, taken):
    times = meetings(row[TIMES])
    if any(day in '토일' for day, _, _ in times):
        return 'Saturday or Sunday'
    if any(room.strip()[:1] in '#*' for room in row[ROOMS].split('/') if room.strip()):
        return 'off the Gwanak campus'
    if any(other[NUMBER] == row[NUMBER] for other in taken):
        return 'another section'
    for other in taken:
        for day, start, end in meetings(other[TIMES]):
            for day2, start2, end2 in times:
                if day == day2 and start < end2 and start2 < end:
                    return f'overlaps {other[NAME]}'
    return None


def main(path):
    sheet = xlrd.open_workbook(path).sheet_by_index(0)
    rows = [sheet.row_values(i) for i in range(3, sheet.nrows)]
    rng = random.Random(20261204)
    where = {rid: (college, dept) for rid, college, dept in DEPARTMENTS}
    for rid in DRAW_ORDER:
        college, dept = where[rid]
        pool = [r for r in rows if r[LEVEL] == '학사' and r[STATE] == '설강' and r[COLLEGE] == college
                and r[DEPT] == dept and r[TIMES] and meetings(r[TIMES])]
        positions = sorted(rng.sample(range(1, len(pool) + 1), min(14, len(pool))), reverse=True)
        taken, credits = [], 0.0
        for position in positions:
            if credits >= 15:
                break
            row = pool[position - 1]
            if not skip_reason(row, taken):
                taken.append(row)
                credits += float(row[CREDITS] or 0)
        for row in pool:
            if credits >= 15:
                break
            if row not in taken and not skip_reason(row, taken):
                taken.append(row)
                credits += float(row[CREDITS] or 0)
        print(f'{rid} {college} {dept} positions={positions} credits={credits:g}')
        for row in taken:
            print(f'  {row[NUMBER]} {row[SECTION]} {row[NAME]} {row[CREDITS]} {row[TIMES]}')


if __name__ == '__main__':
    main(sys.argv[1])
