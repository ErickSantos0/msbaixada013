# Site MS Baixada 013

Site estático, responsivo e sem dependências externas para catálogo de veículos e geração de contatos a partir do Instagram.

## O que já está pronto

- Página inicial responsiva para computador e celular.
- Catálogo com pesquisa, filtro por marca, faixa de preço e ordenação.
- Modal de detalhes de cada veículo.
- Botão de interesse com mensagem automática.
- Integração com WhatsApp quando o número for cadastrado.
- Fallback para Instagram: abre o perfil e copia a mensagem para o Direct.
- Simulador educativo de parcela.
- Formulário de contato sem armazenamento de dados.
- Configuração de SEO básico, dados estruturados, favicon, manifest, robots e sitemap.
- Modo demonstrativo para evitar que veículos fictícios sejam apresentados como estoque real.

## 1. Cadastrar os dados reais

Abra `config.js` e preencha:

```js
whatsappNumber: "5513999999999",
whatsappDisplay: "(13) 99999-9999",
email: "contato@seudominio.com.br",
address: "Endereço completo",
siteUrl: "https://seudominio.com.br",
```

O número do WhatsApp deve conter somente números, com `55` e DDD.

## 2. Trocar os veículos

Abra `vehicles.js`. Cada item possui os seguintes campos:

```js
{
  id: "identificador-unico",
  brand: "Marca",
  model: "Modelo",
  version: "Versão",
  year: 2024,
  modelYear: 2025,
  mileage: 12000,
  transmission: "Automático",
  fuel: "Flex",
  color: "Preto",
  price: 99900,
  status: "Disponível",
  featured: true,
  image: "assets/nome-da-foto.jpg",
  tags: ["Item 1", "Item 2"],
  description: "Descrição real do veículo"
}
```

Coloque as fotos reais dentro da pasta `assets` e altere o campo `image`.

## 3. Desativar o modo demonstrativo

Somente depois de trocar todos os veículos e preços, altere em `config.js`:

```js
demoMode: false,
```

Isso remove o aviso amarelo e os selos “Exemplo”.

## 4. Testar localmente

No terminal, dentro desta pasta:

```bash
python -m http.server 8000
```

Depois abra:

```text
http://localhost:8000
```

## 5. Publicar

A pasta pode ser publicada diretamente em serviços de hospedagem estática, como Netlify, Vercel, Cloudflare Pages ou GitHub Pages. Não é necessário banco de dados para esta versão.

## 6. Antes de colocar no ar

- Trocar todos os veículos demonstrativos.
- Inserir o WhatsApp correto.
- Confirmar quais serviços realmente são oferecidos em `config.js`.
- Inserir domínio, endereço, e-mail e horário reais.
- Atualizar o domínio em `sitemap.xml` e `robots.txt`.
- Testar todos os botões no celular.
- Usar somente fotos autorizadas dos veículos.

## Estrutura

```text
ms-baixada-site/
├── index.html
├── styles.css
├── app.js
├── config.js
├── vehicles.js
├── site.webmanifest
├── robots.txt
├── sitemap.xml
└── assets/
```
