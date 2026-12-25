"""Run: python3 tools/ghl/mini.py  -> tools/ghl/mini-form.css
The look of the GoHighLevel form "TQP-IB - Mini" (Partner Terms, White Label): the home form's (tqp-ib.css, the owner's glass
design) at its compact size, made from that file so the two never drift apart (owner, 25 Dec 2026: "in the home form's style").
The output has no comments and no spare spaces: GHL refuses a CSS of ~24 KB, ~18 KB is fine. Paste all of it into GHL: the
form -> Advanced -> Custom CSS -> Save. Only the look changes; fields, sending, workflows and UTM are untouched."""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__))
s = re.sub(r'/\*.*?\*/', '', open(os.path.join(HERE, 'tqp-ib.css'), encoding='utf-8').read(), flags=re.S)
# the home form's phone size (x .875) is the mini form's size everywhere: its block without the condition
a = s.index('@media (max-width: 380px) {'); b = s.rindex('}')
s = s[:a] + s[a + len('@media (max-width: 380px) {'):b]
F = '#_builder-form#_builder-form'
# left out to keep it under GHL's limit: the agree line and text areas (this form has neither), the button's spare selectors
s = re.sub(r'[^{}]*input\[type="checkbox"\][^{}]*\{[^{}]*\}', '', s)
s = re.sub(r'[^{}]*#_builder-form#_builder-form textarea \{[^{}]*\}', lambda m: '' if m.group(0).split('{')[0].strip() == F + ' textarea' else m.group(0), s)
s = re.sub(r',\s*#_builder-form#_builder-form textarea(:\w+|::placeholder)?(?=\s*[,{])', '', s)
for tail in (' *', '::after', ':hover', ':active', ''):
    long = ('button[type="submit"]%s, form button:not([type="button"])%s, #_builder-form .btn%s, .btn-dark%s, .btn-primary%s, .button-element%s' % ((tail,) * 6))
    assert long in s, long
    s = s.replace(long, '#_builder-form .button-element' + tail)
s += '''
#_builder-form, .form-builder--wrap { padding: 20px 26px 24px !important; }
@media (max-width: 420px) { #_builder-form, .form-builder--wrap { padding: 14px 12px 20px !important; } }
''' + F + ''' input.form-control, ''' + F + ''' input[type="email"], ''' + F + ''' .iti { margin-bottom: 15px !important; }
''' + F + ''' .iti input[type="tel"] { margin-bottom: 0 !important; }
'''
# the country list fits under the phone field, inside the form (the phone stands second here)
s += F + ' .iti__country-list:not(.iti__hide) { max-height: 176px !important; width: min(330px, calc(100vw - 24px)) !important; }\n'
# the names over the fields, also when they are switched off in GHL (then the form has no <label> at all)
for field, name in (('full_name', 'Full name'), ('first_name', 'Full name'), ('email', 'Email address'), ('phone', 'Phone number')):
    s += F + ' .form-builder--item:not(:has(label)):has(input[name="' + field + '"])::before { content: "' + name + '"; }\n'
s += F + ''' .form-builder--item:not(:has(label)):has(input[name="full_name"], input[name="first_name"], input[name="email"], input[name="phone"])::before {
  display: block; margin: 0 0 8px; color: #0b0b0c; font: 700 14px/1.25 'TQ Inter', 'Inter', sans-serif; letter-spacing: -.01em; text-align: start; }
'''
s = re.sub(r'\s+', ' ', s)
s = re.sub(r'\s*([{};,>])\s*', r'\1', s); s = re.sub(r':\s+(?=[^{}]*[;}])', ':', s).replace(' !important', '!important').replace(';}', '}').strip()
open(os.path.join(HERE, 'mini-form.css'), 'w', encoding='utf-8').write(s + '\n')
print(len(s.encode()), 'bytes'); assert len(s) < 18000
