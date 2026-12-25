"""Run: python3 tools/ghl/wl.py  -> tools/ghl/wl-form.css
The look of the GoHighLevel form "TQ Partners" (White Label's demo request): the mini form's (mini-form.css, made by mini.py)
and what that form does not have: a dropdown, the agree line, a template's picture over the fields and a coloured background
(both taken off). Paste all of it into GHL: the form -> Advanced -> Custom CSS -> Save. Only the look; under GHL's limit."""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(HERE, 'mini-form.css'), encoding='utf-8').read().strip()
F = '#_builder-form#_builder-form'
s = s[:s.index(F + ' .form-builder--item:not(:has(label)):has(input[name="full_name"])::before')]   # this form shows its fields' names
# the codes of the smallest places left out, for room (their flag still shows)
for c in 'ai as bm dm gd gu kn ky lc mp ms sx tc vc vg ag nl_ re yt gg im je sj va cc cx io ac sh fo gl ax bl mf pm nf nr pg to sb vu pw wf ck nu ws ki nc tv pf tk fm mh st gq cv gw km er eh bq cw tl aw gp mq gf fk sc'.split():
    s = re.sub(r'(?<=[}, ])\.iti__' + c + r',', '', s); s = re.sub(r',\.iti__' + c + r'(?=\{)', '', s); s = re.sub(r'(?<=\})\.iti__' + c + r'\{--d:"[^"]*"\}', '', s)
s = s.replace("font:400 15px/1 'Inter'", "font:400 15px/1 'TQ Inter','Inter'")
# shorter ways to say the same, to stay under the limit
s = re.sub(r'(?:body )?\.thank-you-message( p)?,body \[class\*="thank-you"\]\1?,body \[class\*="thankyou"\]\1?,body \[class\*="success-message"\]\1?(?:,body \.ghl-thank-you)?', lambda m: 'body [class*="thank"]' + (m.group(1) or ''), s)
s = s.replace(',' + F + ' input[type="number"]', '').replace(',' + F + ' input[name="first_name"]', '').replace(',' + F + ' input[name="name"]', '')
s = s.replace("'TQ Exo','Exo 2','Inter',sans-serif", "'TQ Exo',sans-serif").replace(",-apple-system,'Segoe UI',Roboto,Arial,sans-serif", ',sans-serif')
# the full size of the fields and the button is written over by the compact one further on: only the last word is kept
def last_word(css):
    rules = re.findall(r'(@[^{]*\{(?:[^{}]|\{[^{}]*\})*\}|[^{}]+\{[^{}]*\})', css); seen, out = {}, []
    for r in reversed(rules):
        if r.startswith('@'): out.append(r); continue
        sel, body = r[:-1].split('{', 1); keep = []
        for d in re.findall(r'(?:[^;"(]|"[^"]*"|\((?:"[^"]*"|[^)"])*\))+', body):
            k = d.split(':', 1)[0]; imp = d.endswith('!important')
            if seen.get((sel, k)): continue
            if imp: seen[(sel, k)] = 1
            keep.append(d)
        if keep: out.append(sel + '{' + ';'.join(keep) + '}')
    return ''.join(reversed(out))
s = last_word(s)
C = F + ' .form-field-wrapper:has(input[type="checkbox"])'
s += re.sub(r'\s*\n\s*', '', f'''
#_builder-form .image-container,#_builder-form img,{F} .form-field-wrapper:not(:has(input,select,textarea,button,.button-element,.multiselect,iframe)){{display:none!important}}
body,body div:not(.iti__flag){{background-image:none!important}}
{F} input{{font-family:'TQ Inter',sans-serif!important}}
{F} .multiselect{{min-height:0!important;background:none!important;margin:0 0 15px!important;color:#0b0b0c!important}}
{F} .multiselect .multiselect__tags{{box-sizing:border-box!important;height:47px!important;min-height:0!important;padding:0 40px 0 14px!important;border:1px solid #c3c3c6!important;border-bottom-color:#a6a6aa!important;border-radius:10.5px!important;background:#f5f5f7!important;box-shadow:inset 0 1px 0 #fff,0 6px 12px -8px rgba(18,22,30,.22)!important}}
{F} .multiselect--active .multiselect__tags{{border-color:#e7131b!important}}
{F} .multiselect__single,{F} .multiselect__placeholder,{F} .multiselect__input{{display:block;margin:0!important;padding:0!important;min-height:0!important;color:#0b0b0c!important;font-size:16px!important;line-height:45px!important;background:none!important;border:0!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}
{F} .multiselect__select{{top:0!important;right:4px!important;height:47px!important;background:none!important}}
{F} .multiselect__select::before{{border-color:#0b0b0c transparent transparent!important}}
{F} .multiselect__content-wrapper{{z-index:9!important;max-height:190px!important;background:#fff!important;border:1px solid #d3d6dc!important;border-radius:10.5px!important;box-shadow:0 16px 32px -12px rgba(18,22,30,.25)!important}}
{F} .multiselect__option{{min-height:0!important;padding:12px 14px!important;color:#0b0b0c!important;font-size:15px!important;white-space:normal!important}}
{F} .multiselect__option--highlight,{F} .multiselect__option:hover{{background:#e7131b!important;color:#fff!important}}
{F} .multiselect__option::after{{display:none!important}}
{C}{{position:relative!important;margin:13px 0 0!important;padding:0 0 0 29px!important}}
{C} div,{C} label{{position:static!important;padding:0!important;margin:0!important;gap:0!important}}
{C} label,{C} label *,{C} p,{C} span{{display:inline!important;margin:0!important;font-size:13px!important;font-weight:400!important;line-height:1.45!important;color:#3a3b40!important}}
{F} input[type="checkbox"]{{-webkit-appearance:none;appearance:none;position:absolute!important;left:0;top:0;width:19px!important;height:19px!important;margin:0!important;border:1.5px solid #8d9099!important;border-radius:6px!important;background:#fff!important;cursor:pointer}}
{F} input[type="checkbox"]:checked{{border-color:#e7131b!important;background:#e7131b url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23fff' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m3.5 8.5 3 3 6-7'/%3E%3C/svg%3E") center/13px no-repeat!important}}
''')
open(os.path.join(HERE, 'wl-form.css'), 'w', encoding='utf-8').write(s + '\n')
print(len(s.encode()), 'bytes'); assert len(s) < 18000 and s.count('{') == s.count('}')
