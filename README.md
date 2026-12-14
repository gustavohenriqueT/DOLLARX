# Catálogo Dollar X

Catálogo online de moda masculina. O cliente escolhe as peças e o tamanho, monta a sacola e o pedido sai pronto pro WhatsApp da loja. Não tem pagamento no site.

- **Cliente**: `/` mostra o catálogo, a sacola em formato de comanda e o botão que abre o WhatsApp com o pedido.
- **Dono**: `/admin` pede login e permite cadastrar, editar, marcar como esgotado e excluir produtos, com fotos.

## Rodar no computador

```bash
npm install
npm run dev
```

Sem configurar nada, o site roda em **modo demonstração**: os produtos ficam só no navegador e o login do dono aceita qualquer e-mail com a senha `demo`.

## Ligar o Supabase (dados de verdade)

1. Crie um projeto grátis em supabase.com.
2. Em **SQL Editor**, cole o conteúdo de `supabase/schema.sql` e execute. Isso cria a tabela de produtos, a pasta de fotos e as regras de acesso (todos veem, só o dono edita).
3. Em **Authentication > Users**, crie o usuário do dono (e-mail e senha).
4. Em **Authentication > Sign In / Providers**, desligue o cadastro aberto, pra ninguém além do dono conseguir criar conta.
5. Copie `.env.example` para `.env` e preencha com a URL e a chave `anon` do projeto (Project Settings > API).

## Trocar o número do WhatsApp

No `.env`, mude `VITE_WHATSAPP_NUMBER` (só números, com 55 e DDD). O padrão é o número que aparece no Instagram da loja.

## Trocar o visual

Cores e fontes ficam em `src/theme.css`. O logo é `public/logo.png`.

## Publicar

```bash
npm run build
```

Suba a pasta `dist` na Vercel ou na Netlify (as duas já estão configuradas pra funcionar com a rota `/admin`). Lembre de cadastrar as variáveis do `.env` no painel delas.

## Formatação

O projeto usa Biome: `npx biome format --write src`.

## Movimento e usabilidade

Tudo respeita a configuração "reduzir movimento" do celular: nesse caso as animações somem e as trocas ficam instantâneas.

- `src/lib/motion.ts`: mola elástica, janela crescendo a partir de onde o toque começou, e o voo da miniatura até a sacola.
- `src/lib/use-sheet.ts`: abrir, fechar (interrompível no meio), arrastar pra baixo e arremessar a janela no celular.
- `src/components/RollingNumber.tsx`: números que rolam até o valor novo.
- `src/components/Swap.tsx`: troca de ícone ou texto com desfoque.
- `src/lib/toast.tsx`: aviso com "Desfazer" depois de colocar ou tirar peça da sacola.
