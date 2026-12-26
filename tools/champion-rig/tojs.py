import base64, sys
data = base64.b64encode(open(sys.argv[1], 'rb').read()).decode()
open(sys.argv[2], 'w').write('export default "' + data + '";')
print(len(data))
