"""Only publishable Supabase settings may enter either application bundle."""
import json
import re
from pathlib import Path

def settings(root):
    path = root / 'mobile.local.json'
    if not path.exists():
        return {}
    config = json.loads(path.read_text())
    if isinstance(config,dict) and set(config) == {'url','key'} and config['key'] == '':
        return {}
    if (not isinstance(config,dict) or set(config) != {'url','key'} or
        not re.fullmatch(r'https://[a-z0-9]+\.supabase\.co',config['url']) or
        not re.fullmatch(r'sb_publishable_[A-Za-z0-9_-]{16,}',config['key'])):
        raise ValueError('Expected Supabase project URL and publishable key only')
    return config

def free(row):
    return 1 <= int(row['num']) <= 7
