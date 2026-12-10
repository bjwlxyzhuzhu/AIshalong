FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force
COPY server/server.js server/jianglian.js server/imagegen.js ./
COPY dist/ ./public/
RUN mkdir -p /data \
 && test -s public/index.html && test -s public/education/index.html && test -s public/enterprise/index.html \
 && test -s public/government/index.html && test -s public/justice/index.html && test -s public/bank/index.html \
 && test -s public/medical/index.html && test -s public/customs/index.html && test -s public/imagegen/index.html \
 && test -s public/justice/vendor/three.min.js && test -s public/haiguan/index.html && test -s public/haiguan/vendor/three.min.js && test -s public/medical/vendor/three.min.js && test -s public/gongjiang/index.html && test -s public/gongjiang/vendor/three.min.js && test -s public/admin/index.html \
 && test -s public/portal-assets/salon-qr.png && test -s public/portal-assets/skills.json && test -s public/portal-assets/works.json \
 && test -s public/portal-assets/courseware.json && test -s public/courseware/qidao-manbing/index.html && test -s public/courseware/qidao-manbing/assets/three.min.js \
 && test -s public/portal-assets/avatar-1.webp && test -s public/portal-assets/avatar-2.webp \
 && test -s public/jianglian/index.html && test -s public/jianglian/app.js && test -s public/jianglian/rules.js && test -s public/jianglian/data.js \
 && node --check server.js && node --check jianglian.js && node --check imagegen.js \
 && node -e "require.resolve('mammoth');require.resolve('pdfjs-dist/legacy/build/pdf.mjs');require.resolve('pdfjs-dist/cmaps/UniGB-UCS2-H.bcmap')" \
 && PUBLIC_DIR=/app/public node -e "const R=require('/app/public/jianglian/rules.js');if(R.classify('军品图号JP-0712').level!=='secret')process.exit(1)"
ENV PORT=80 DATA_DIR=/data PUBLIC_DIR=/app/public
VOLUME ["/data"]
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 CMD wget --spider -q http://127.0.0.1/healthz || exit 1
CMD ["node", "server.js"]
