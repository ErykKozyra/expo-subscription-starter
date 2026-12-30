> TEMPLATE, review before publishing

# Política de Privacidade

Esta política explica quais dados pessoais o {{appName}} e este site tratam, para quê, com qual base legal, por quanto tempo e quais são os seus direitos. Ela segue a Lei Geral de Proteção de Dados Pessoais (LGPD, Lei nº 13.709/2018) e o Regulamento Geral sobre a Proteção de Dados da União Europeia (RGPD).

## Controlador

O controlador dos seus dados é {{businessName}}, {{businessAddressInline}}. Para qualquer pergunta sobre os seus dados ou para exercer os seus direitos, escreva para {{businessEmail}}.
{{#if dataProtectionOfficer}}
Encarregado pelo tratamento de dados pessoais: {{dataProtectionOfficer}}
{{/if}}
{{#if representative}}
Nosso representante (art. 27 do RGPD): {{representative}}
{{/if}}

## Em resumo

- O que você cria no app fica no seu dispositivo{{#if auth}}, a menos que você entre na sua conta e faça um backup na nuvem{{/if}}.
- Você pode usar o app sem conta.
- Não há anúncios. Não usamos identificadores de publicidade, não rastreamos você em apps ou sites de outras empresas e não vendemos os seus dados.
{{#if privacySwitches}}
- Em Ajustes, Privacidade, você decide o que o app pode enviar.
{{/if}}

## Dados no seu dispositivo

O conteúdo que você cria fica salvo apenas no seu dispositivo, e nós não temos acesso a ele. Os backups que você exporta são arquivos sob o seu controle. Seus ajustes e eventuais lembretes também ficam no seu dispositivo. O iOS mostra os lembretes sem nenhum servidor.

## Compras

Você compra as assinaturas da Apple, pela App Store. A Apple cuida do pagamento, da cobrança, do cancelamento e dos reembolsos conforme os próprios termos e a própria política de privacidade. Na União Europeia, a vendedora é a Apple Distribution International Ltd. Nunca recebemos os seus dados de pagamento.

Para verificar a sua assinatura e desbloquear o app, usamos o RevenueCat (RevenueCat, Inc., EUA). O app se conecta ao RevenueCat ao iniciar, mesmo que você não tenha comprado nada. O RevenueCat recebe:

- um ID de usuário aleatório que o app cria e salva no seu dispositivo{{#if auth}} (o ID da sua conta no lugar dele, depois que você entra){{/if}}
- os dados de compra que a Apple fornece para este app: produtos, preços, datas, status do teste e da renovação
- o identificador que o iOS dá a todos os apps do mesmo desenvolvedor no seu dispositivo (identifier for vendor)
- dados técnicos como seu endereço IP, tipo de dispositivo, versões do iOS e do app, idioma e país
{{#if analytics}}
- o ID de instalação com hash das estatísticas de uso, enquanto elas estiverem ativadas (veja abaixo)
{{/if}}

O RevenueCat também nos mostra totais: quantas pessoas abriram o app, em quais países e o que foi comprado.

**Base legal:** execução de contrato com você (art. 7º, V, da LGPD; art. 6(1)(b) do RGPD). Sem esses dados não conseguimos fornecer a assinatura que você pagou. Para os totais, é o nosso legítimo interesse em saber como o app vende (art. 7º, IX, da LGPD; art. 6(1)(f) do RGPD). O RevenueCat trata os dados em nosso nome, como operador.
**Retenção:** enquanto você usar o app. Excluímos o seu registro no RevenueCat quando você pedir, salvo se a lei exigir que o mantenhamos.

{{#if analytics}}
## Estatísticas de uso

Para saber quais partes do app são usadas e onde as pessoas travam, o app envia estatísticas de uso para a TelemetryDeck (TelemetryDeck GmbH, Alemanha; hospedagem na UE).

- **O que é enviado:** eventos como "tela aberta" ou "compra concluída" com valores fixos e números, o horário, um ID de sessão aleatório, o idioma do app e a sua configuração de região. Nunca o seu conteúdo, seu nome, seu e-mail ou um identificador de publicidade.
- **ID de instalação:** um ID aleatório que o app cria e salva no seu dispositivo. O app aplica um hash antes de enviar, e a TelemetryDeck aplica outro hash com um valor secreto próprio. Segundo a TelemetryDeck, os dados que ela guarda não permitem identificar você.
- **Vínculo com as compras:** o RevenueCat também recebe o ID de instalação com hash, para que possamos ver quais passos no app levam a uma compra.
- A cada envio, o seu endereço IP chega ao servidor da TelemetryDeck, como em qualquer conexão à internet.

{{#if optIn}}
**Base legal:** o seu consentimento (art. 7º, I, da LGPD; art. 6(1)(a) do RGPD). Salvar o ID de instalação no seu dispositivo também depende do seu consentimento (art. 5(3) da Diretiva 2002/58/CE da UE). O app não cria nenhum ID de instalação nem envia nada antes de você aceitar na primeira tela. Você pode revogar o consentimento a qualquer momento em Ajustes, Privacidade, sem afetar o que foi enviado antes.
{{/if}}
{{#if !optIn}}
**Base legal:** o nosso legítimo interesse em melhorar o app, a sua introdução e a sua oferta de assinatura (art. 7º, IX, da LGPD; art. 6(1)(f) do RGPD). {{#if optOut}}As estatísticas de uso ficam ativadas até você desativá-las em Ajustes, Privacidade.{{/if}}{{#if consentNone}}Esta versão do app não tem um botão para as estatísticas de uso.{{/if}}
{{/if}}
{{#if !consentNone}}
Quando você desativa as estatísticas de uso, os dados ainda não enviados são apagados do seu dispositivo e o ID de instalação é removido do RevenueCat.
{{/if}}
**Retenção:** a TelemetryDeck guarda as estatísticas de uma forma que, segundo ela, não pode mais ser vinculada a você. Nós as usamos enquanto oferecermos o app.

{{/if}}
{{#if crashReports}}
## Relatórios de falhas

Quando o app trava ou encontra um erro, ele envia um relatório para o Sentry (Functional Software, Inc., EUA). Guardamos os relatórios na região de dados da UE do Sentry (Frankfurt, Alemanha).

- **O que é enviado:** o erro e o ponto do código onde ele ocorreu, a versão e o idioma do app, o modelo do dispositivo, a versão do iOS, detalhes técnicos como memória livre e as telas abertas logo antes do erro. Textos que possam vir do seu conteúdo são removidos antes do envio. Sem capturas de tela, sem ID de conta, sem e-mail.
- O Sentry recebe o seu endereço IP com cada relatório. Configuramos o Sentry para não guardá-lo.

{{#if optIn}}
**Base legal:** o seu consentimento (art. 7º, I, da LGPD; art. 6(1)(a) do RGPD; para salvar e ler dados no seu dispositivo, também o art. 5(3) da Diretiva 2002/58/CE da UE). O app não envia relatórios antes de você aceitar na primeira tela. Você pode revogar o consentimento a qualquer momento em Ajustes, Privacidade, sem afetar o que foi enviado antes.
{{/if}}
{{#if !optIn}}
**Base legal:** o nosso legítimo interesse em encontrar e corrigir erros (art. 7º, IX, da LGPD; art. 6(1)(f) do RGPD). {{#if optOut}}Os relatórios de falhas ficam ativados até você desativá-los em Ajustes, Privacidade.{{/if}}{{#if consentNone}}Esta versão do app não tem um botão para os relatórios de falhas.{{/if}}
{{/if}}
O Sentry trata os relatórios em nosso nome, como operador.
**Retenção:** o Sentry apaga os relatórios em no máximo 90 dias.

{{/if}}
{{#if updates}}
## Atualizações do app

Ao abrir, o app pergunta ao servidor de atualizações da Expo (650 Industries, Inc., EUA) se existe uma versão mais nova do código do app. A solicitação contém um ID aleatório salvo no seu dispositivo (ele permite que uma atualização chegue primeiro a uma parte dos dispositivos), a plataforma e a versão do app. A Expo vê o seu endereço IP.

**Base legal:** o nosso legítimo interesse em entregar correções de forma rápida e segura (art. 7º, IX, da LGPD; art. 6(1)(f) do RGPD). Não usamos esses dados para mais nada e não os guardamos.

{{/if}}
{{#if auth}}
## Conta e backup na nuvem

A conta é opcional. Se você entrar, usamos o Supabase (Supabase, Inc., EUA; nosso projeto guarda os dados na UE) para a conta e os seus backups na nuvem.

- **O que guardamos:** o seu e-mail, o seu nome se você entrar com a Apple e compartilhá-lo, um ID de usuário, o idioma do app e os seus 5 backups na nuvem mais recentes. Um backup contém o conteúdo do app. Com "Entrar com a Apple", você pode compartilhar um endereço de retransmissão privado no lugar do seu e-mail real.
- Enviamos os códigos de acesso para o seu e-mail. O Supabase vê o seu endereço IP quando o app se conecta.

**Base legal:** execução de contrato com você (art. 7º, V, da LGPD; art. 6(1)(b) do RGPD): você pediu uma conta e backups na nuvem. O Supabase trata os dados em nosso nome, como operador.
**Retenção:** até você excluir a sua conta. A exclusão apaga a conta, o perfil{{#if remotePush}}, os tokens de push{{/if}} e todos os backups na nuvem. Como fazer: [Excluir sua conta]({{accountDeletionUrl}}).

{{/if}}
{{#if remotePush}}
## Notificações push

Somente se você ativar as notificações push em Ajustes, Conta e permiti-las no iOS. O app recebe então um token de push da Expo (650 Industries, Inc., EUA), que funciona com o serviço de push da Apple, e o salva com o seu ID de usuário e o idioma do app no nosso projeto do Supabase. Enviamos as notificações pela Expo, que as repassa à Apple.

**Base legal:** o seu consentimento (art. 7º, I, da LGPD; art. 6(1)(a) do RGPD). Você pode revogá-lo a qualquer momento desativando as notificações push em Ajustes, Conta.
**Retenção:** apagamos o token quando você desativa as notificações push, sai da conta ou exclui a conta, ou quando o serviço de push informa que ele não é mais válido.

{{/if}}
## E-mails para nós

Quando você nos escreve, usamos o seu e-mail e a sua mensagem para responder. Quando você escreve pelo app, ele preenche a própria versão, o modelo do seu dispositivo, a sua versão do iOS e o seu idioma. Você vê isso antes de enviar e pode apagar.

**Base legal:** execução de contrato (art. 7º, V, da LGPD; art. 6(1)(b) do RGPD) para perguntas sobre a sua compra{{#if auth}} ou conta{{/if}}; nos demais casos, o nosso legítimo interesse em responder (art. 7º, IX, da LGPD; art. 6(1)(f) do RGPD).
**Retenção:** até o seu pedido ser resolvido e não se esperarem mais perguntas.

## Este site

Estas páginas não usam cookies nem ferramentas de análise. Para entregar as páginas, o nosso provedor de hospedagem trata o seu endereço IP nos registros do servidor{{#if websiteHost}} (hospedagem: {{websiteHost}}){{/if}}. Base legal: o nosso legítimo interesse em um site seguro (art. 7º, IX, da LGPD; art. 6(1)(f) do RGPD).

## Compartilhamento e transferência internacional

Os seus dados são tratados fora do Brasil pelos destinatários abaixo.

- Apple Distribution International Ltd. (Irlanda), para as compras, como controladora independente. A Apple transfere dados para a Apple Inc. nos EUA com base nas cláusulas contratuais padrão da UE.
- RevenueCat, Inc. (EUA): transferências com base nas cláusulas contratuais padrão da UE.
{{#if analytics}}
- TelemetryDeck GmbH (Alemanha): dados mantidos na UE.
{{/if}}
{{#if crashReports}}
- Functional Software, Inc. (Sentry, EUA): dados guardados na UE. O Sentry é certificado no EU-U.S. Data Privacy Framework (decisão de adequação da Comissão Europeia) e também usa as cláusulas contratuais padrão da UE.
{{/if}}
{{#if auth}}
- Supabase, Inc. (EUA): dados guardados na UE, transferências com base nas cláusulas contratuais padrão da UE.
{{/if}}
{{#if expo}}
- 650 Industries, Inc. (Expo, EUA): certificada no EU-U.S. Data Privacy Framework.
{{/if}}
- O nosso provedor de hospedagem e o nosso provedor de e-mail: se tratarem dados fora da UE, fazem isso com base em uma decisão de adequação da Comissão Europeia ou nas cláusulas contratuais padrão da UE.

Você pode pedir uma cópia das cláusulas contratuais padrão pelo e-mail {{businessEmail}}.

## Seus direitos

Pela LGPD (art. 18), você tem direito a:

- confirmação da existência de tratamento e acesso aos dados
- correção de dados incompletos, inexatos ou desatualizados
- anonimização, bloqueio ou eliminação de dados desnecessários, excessivos ou tratados em desconformidade com a lei
- portabilidade dos dados a outro fornecedor
- eliminação dos dados tratados com o seu consentimento
- informação sobre as entidades com as quais compartilhamos dados
- informação sobre a possibilidade de não dar consentimento e as consequências da negativa
- revogação do consentimento a qualquer momento
- peticionar contra nós perante a Autoridade Nacional de Proteção de Dados (ANPD)

O RGPD dá direitos semelhantes (arts. 15 a 21) e o direito de apresentar reclamação a uma autoridade de controle da UE (art. 77). [Lista das autoridades da UE](https://www.edpb.europa.eu/about-edpb/about-edpb/members_en)

**Direito de oposição:** quando tratamos os seus dados com base no nosso legítimo interesse, você pode se opor a qualquer momento (art. 18, § 2º, da LGPD; art. 21 do RGPD). {{#if privacySwitches}}Para as estatísticas de uso e os relatórios de falhas, os botões em Ajustes, Privacidade fazem isso na hora. {{/if}}Para se opor, escreva para {{businessEmail}}.

A maior parte dos dados descritos aqui não está ligada ao seu nome nem ao seu e-mail. Para encontrar os seus dados, podemos pedir detalhes, como a data de uma compra.

## Você precisa fornecer dados?

Não. Você não precisa nos dar nenhum dado pessoal para usar o app. Sem os dados de compra, porém, não conseguimos fornecer uma assinatura{{#if auth}}, e sem um e-mail ou "Entrar com a Apple" você não consegue criar uma conta{{/if}}. Não tomamos decisões baseadas unicamente em tratamento automatizado, incluindo a definição de perfis, que produzam efeitos jurídicos ou afetem você de forma igualmente significativa.

## Crianças

O app não é direcionado a crianças. Ele não pergunta a data de nascimento a ninguém.

Em alguns lugares, como no Texas e na Califórnia, a lei nos obriga a verificar a faixa etária de quem usa o app. Só nesses lugares o app pede essa informação ao iPhone. O iPhone informa apenas a faixa etária da Conta Apple, por exemplo “menos de 13 anos”, e nunca a data de nascimento. Em alguns países, ele pergunta antes se pode compartilhar a faixa etária. O app a usa só para cumprir essas leis, não a salva e não a envia para nós.

{{#if privacySwitches}}
Se o iPhone informar que essa pessoa tem menos de 13 anos, o app não pergunta sobre estatísticas de uso e relatórios de falhas e não os envia. Também não abre sozinho a oferta de assinatura e não pede avaliação. Nesse caso, as empresas citadas nesta política recebem só os outros dados descritos acima. Fora isso, não coletamos conscientemente dados de menores de 13 anos.
{{/if}}
{{#if !privacySwitches}}
Se o iPhone informar que essa pessoa tem menos de 13 anos, o app não abre sozinho a oferta do {{appName}} Pro e não pede avaliação. Nesse caso, as empresas citadas nesta política recebem só o que está descrito acima. Fora isso, não coletamos conscientemente dados de menores de 13 anos.
{{/if}}

## Alterações

Atualizamos esta política quando o app, os nossos prestadores de serviço ou a lei mudam. A versão em vigor está sempre nesta página.
