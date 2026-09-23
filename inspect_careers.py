import json

with open('ml/transformer/careers.json', 'r') as f:
    careers = json.load(f)

print(f"Total careers in careers.json: {len(careers)}")
print("-" * 100)
for c in careers:
    subjs = ', '.join(c.get('related_subjects', []))
    streams = ', '.join(c.get('suitable_streams', []))
    print(f"{c['career_name']:<35} | Subj: {subjs:<40} | Streams: {streams}")
