# Vitrine Livre

Vitrine multimercado independente, construída com HTML, CSS e JavaScript puro.

- Site publicado: https://vitrina-livre.pages.dev
- Repositório: https://github.com/geovanesouel999-hub/Vitrina_livre
- Hospedagem: Cloudflare Pages
- Branch de produção: main

## Funcionalidades atuais

- Busca, categorias e ordenação de produtos.
- Painel de gestão local para cadastrar, editar e excluir produtos.
- Validação de links HTTPS e categorias permitidas.
- Backup e importação de catálogo JSON (limite de 2 MB).
- Exportação CSV de cliques locais com proteção contra fórmulas de planilha.
- Registro de cliques no navegador atual.
- Página com atalhos para programas oficiais de afiliados.
- Aviso de transparência sobre links de afiliados.
- SEO básico, sitemap e robots.txt.
- Layout responsivo, navegação por teclado e respeito à preferência de movimento reduzido.

## Limitações operacionais — importante

1. **Não há catálogo de produtos reais cadastrado por padrão.** Só publique ofertas depois de obter aprovação no programa e gerar o próprio link.
2. **O painel é local.** Dados ficam no localStorage do navegador e não são compartilhados com outros dispositivos ou visitantes.
3. **Não há login nem backend.** O painel não deve ser considerado uma área administrativa segura para operação multiusuário.
4. **Cliques não são vendas.** Conversões, cancelamentos e comissões devem ser conferidos no painel oficial do programa.
5. **Não há promessa de renda.** Resultado depende de aprovação, tráfego, regras, conversão e condições dos parceiros.
6. **Documentos legais são rascunhos.** Inserir identificação e canal de contato do responsável e solicitar revisão de privacidade/LGPD antes da operação comercial.
7. Não armazenar senhas, chaves secretas, dados bancários ou documentos pessoais no painel local.

## Cadastrar uma oferta nesta versão

1. Acesse o site e abra **Gestão local**.
2. Informe nome, categoria, preço conferido, descrição e link HTTPS gerado em sua conta aprovada.
3. Confira o link de destino e a informação do produto.
4. Exporte um backup JSON periodicamente.

## Programas oficiais

Consulte [programas-afiliados.html](programas-afiliados.html). O cadastro, aprovação, dados fiscais/bancários, aceite de termos e geração dos links devem ser feitos pelo titular da conta diretamente nos portais oficiais.

## Próximas etapas para operação centralizada

- Definir provedor de identidade/autenticação e responsáveis autorizados.
- Projetar API e banco com regras de acesso por função, validação no servidor, proteção contra abuso e backups.
- Verificar limites e custos atuais da Cloudflare antes de criar Workers, D1 ou outros recursos.
- Não reutilizar bancos de dados de outros projetos.
- Só depois migrar o catálogo local para a base central.
- Integrar relatórios de vendas apenas pelas APIs/relatórios autorizados pelos programas.

## Custo e escopo

A versão estática usa Cloudflare Pages. Nenhum Worker, banco D1, serviço de login, analytics ou integração de marketplace foi criado para esta vitrine nesta etapa. Serviços adicionais podem ter limites ou custos; não ativar sem validar o plano e a estimativa de uso.
