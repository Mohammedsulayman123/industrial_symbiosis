import sys
if 'python_worker.document_parser' in sys.modules:
    del sys.modules['python_worker.document_parser']

from python_worker.document_parser import DocumentParser
import json
import os

parser = DocumentParser()

# Parse all uploaded files
files = [f for f in os.listdir('uploads') if f.endswith('.txt')][:3]
print(f'Testing {len(files)} files:\n')

for filename in files:
    filepath = f'uploads/{filename}'
    try:
        result = parser.parse(filepath)
        print(f'✅ {filename}')
        print(f'   Inputs: {result["inputs"]}')
        print(f'   Outputs: {len(result["outputs"])} found')
        print()
    except Exception as e:
        print(f'❌ {filename}: {e}\n')
