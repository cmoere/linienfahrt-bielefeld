cd /home/claude/spiel; npx esbuild src/main.js --bundle --format=iife --outfile=app/game.js --loader:.woff2=dataurl --log-level=error || exit 1
