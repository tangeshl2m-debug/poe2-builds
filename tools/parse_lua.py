import math
import json
import re
import os

LUA_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "tree_1_0.lua")


class LuaParser:
    """Fast recursive-descent parser for PoB tree.lua data tables."""
    def __init__(self, text: str):
        self.s = text
        self.n = len(text)
        self.i = 0

    def skip_ws(self):
        s, n, i = self.s, self.n, self.i
        while i < n:
            ch = s[i]
            if ch in ' \t\r\n':
                i += 1
            elif ch == '-' and i + 1 < n and s[i + 1] == '-':
                # line comment
                j = s.find('\n', i + 2)
                i = n if j == -1 else j + 1
            else:
                break
        self.i = i

    def parse_string(self):
        quote = self.s[self.i]
        self.i += 1
        out = []
        s, n = self.s, self.n
        while self.i < n:
            ch = s[self.i]
            if ch == quote:
                self.i += 1
                return ''.join(out)
            if ch == '\\':
                self.i += 1
                if self.i >= n:
                    break
                esc = s[self.i]
                self.i += 1
                if esc == 'n':
                    out.append('\n')
                elif esc == 't':
                    out.append('\t')
                elif esc == 'r':
                    out.append('\r')
                else:
                    out.append(esc)
            else:
                out.append(ch)
                self.i += 1
        return ''.join(out)

    def parse_number(self):
        start = self.i
        s, n = self.s, self.n
        if s[self.i] == '-':
            self.i += 1
        while self.i < n and (s[self.i].isdigit() or s[self.i] in '.eE+-'):
            if s[self.i] in '+-' and s[self.i - 1] not in 'eE':
                break
            self.i += 1
        num_str = s[start:self.i]
        if '.' in num_str or 'e' in num_str or 'E' in num_str:
            return float(num_str)
        return int(num_str)

    def parse_ident(self):
        start = self.i
        s, n = self.s, self.n
        while self.i < n and (s[self.i].isalnum() or s[self.i] == '_'):
            self.i += 1
        return s[start:self.i]

    def parse_value(self):
        self.skip_ws()
        ch = self.s[self.i]
        if ch == '{':
            return self.parse_table()
        if ch in ('"', "'"):
            return self.parse_string()
        if ch == '-' or ch.isdigit():
            return self.parse_number()
        ident = self.parse_ident()
        if ident == 'true':
            return True
        if ident == 'false':
            return False
        if ident == 'nil':
            return None
        return ident

    def parse_table(self):
        self.i += 1  # skip '{'
        res_dict = {}
        res_list = []
        is_array = True
        seq_idx = 1
        s, n = self.s, self.n

        while True:
            self.skip_ws()
            if self.i >= n or s[self.i] == '}':
                if self.i < n:
                    self.i += 1
                break

            ch = s[self.i]
            if ch == '[':
                self.i += 1
                key = self.parse_value()
                self.skip_ws()
                if self.i < n and s[self.i] == ']':
                    self.i += 1
                self.skip_ws()
                if self.i < n and s[self.i] == '=':
                    self.i += 1
                val = self.parse_value()
                if isinstance(key, int) and key == seq_idx and is_array:
                    res_list.append(val)
                    seq_idx += 1
                else:
                    if is_array and res_list:
                        for idx, item in enumerate(res_list, 1):
                            res_dict[idx] = item
                        res_list = []
                    is_array = False
                    res_dict[key] = val
            else:
                # Could be ident = val OR positional val
                save_i = self.i
                if ch.isalpha() or ch == '_':
                    ident = self.parse_ident()
                    self.skip_ws()
                    if self.i < n and s[self.i] == '=':
                        self.i += 1
                        val = self.parse_value()
                        if is_array and res_list:
                            for idx, item in enumerate(res_list, 1):
                                res_dict[idx] = item
                            res_list = []
                        is_array = False
                        res_dict[ident] = val
                    else:
                        self.i = save_i
                        val = self.parse_value()
                        if is_array:
                            res_list.append(val)
                            seq_idx += 1
                        else:
                            res_dict[seq_idx] = val
                            seq_idx += 1
                else:
                    val = self.parse_value()
                    if is_array:
                        res_list.append(val)
                        seq_idx += 1
                    else:
                        res_dict[seq_idx] = val
                        seq_idx += 1

            self.skip_ws()
            if self.i < n and s[self.i] in (',', ';'):
                self.i += 1

        return res_list if is_array else res_dict

    def parse_root(self):
        self.skip_ws()
        if self.s[self.i:self.i + 6] == 'return':
            self.i += 6
        return self.parse_value()


if __name__ == '__main__':
    txt = open(LUA_PATH, encoding='utf-8').read()
    data = LuaParser(txt).parse_root()
    print("Parsed keys:", list(data.keys()))
    print("Groups:", len(data['groups']), "Nodes:", len(data['nodes']))
    # Check classes & ascendancies
    for c in data['classes']:
        print("CLASS:", c['name'], "bg:", c['background'], "ascs:", [a['name'] for a in c.get('ascendancies', [])])
    # Check ascStart nodes
    asc_starts = {nid: nd for nid, nd in data['nodes'].items() if nd.get('isAscendancyStart')}
    print("ASC STARTS:", len(asc_starts))
    for nid, nd in asc_starts.items():
        print("  ", nid, nd.get('ascendancyName'), "grp:", nd.get('group'))
