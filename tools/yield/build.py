open('index.html','w').write(open('head.html').read()+open('body.html').read()+'<script>\n'+open('app.js').read()+'</script>\n</body></html>\n')
print('built')
