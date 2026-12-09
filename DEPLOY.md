# Publicar gratuitamente no GitHub Pages

O Luchess já está configurado para publicar a pasta `dist` pelo GitHub Actions.

1. Crie um repositório **público** no GitHub e envie os arquivos desta pasta. No plano gratuito, o GitHub Pages exige um repositório público.
2. Em **Settings → Pages**, escolha **GitHub Actions** como fonte de publicação.
3. Envie ou atualize a branch `main`. O fluxo em `.github/workflows/pages.yml` publicará `dist` e o GitHub mostrará o endereço do site em **Settings → Pages**.

O endereço `github.io` não exige renovação. Um domínio próprio é opcional e tem renovação cobrada pelo registrador.
