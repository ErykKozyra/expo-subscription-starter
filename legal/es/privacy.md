> TEMPLATE, review before publishing

# Política de privacidad

Esta política explica qué datos personales tratan {{appName}} y este sitio web, para qué, con qué base jurídica, durante cuánto tiempo y qué derechos tienes.

## Responsable del tratamiento

El responsable del tratamiento según el Reglamento General de Protección de Datos (RGPD) es {{businessName}}, {{businessAddressInline}}. Para cualquier pregunta sobre tus datos, escribe a {{businessEmail}}.
{{#if dataProtectionOfficer}}
Delegado de protección de datos: {{dataProtectionOfficer}}
{{/if}}
{{#if representative}}
Nuestro representante (art. 27 RGPD): {{representative}}
{{/if}}

## En resumen

- Lo que creas en la aplicación se queda en tu dispositivo{{#if auth}}, salvo que inicies sesión y hagas una copia en la nube{{/if}}.
- Puedes usar la aplicación sin cuenta.
- No hay anuncios. No usamos identificadores publicitarios, no te seguimos a través de aplicaciones o sitios web de otras empresas y no vendemos tus datos.
{{#if privacySwitches}}
- En Ajustes, Privacidad decides qué puede enviar la aplicación.
{{/if}}

## Datos en tu dispositivo

El contenido que creas se guarda solo en tu dispositivo y no podemos verlo. Las copias de seguridad que exportas son archivos bajo tu control. Tus ajustes y tus posibles recordatorios también se guardan en tu dispositivo. iOS muestra los recordatorios sin ningún servidor.

## Compras

Compras las suscripciones a Apple a través de la App Store. Apple se encarga del pago, la facturación, la cancelación y los reembolsos según sus propias condiciones y su propia política de privacidad. En la Unión Europea, el vendedor es Apple Distribution International Ltd. Nunca recibimos tus datos de pago.

Para comprobar tu suscripción y desbloquear la aplicación usamos RevenueCat (RevenueCat, Inc., EE. UU.). La aplicación se conecta a RevenueCat al iniciarse, aunque no hayas comprado nada. RevenueCat recibe:

- un ID de usuario aleatorio que la aplicación crea y guarda en tu dispositivo{{#if auth}} (tu ID de cuenta en su lugar, cuando inicias sesión){{/if}}
- los datos de compra que Apple facilita para esta aplicación: productos, precios, fechas, estado de la prueba y de la renovación
- el identificador que iOS asigna a todas las aplicaciones de un mismo desarrollador en tu dispositivo (identifier for vendor)
- datos técnicos como tu dirección IP, el tipo de dispositivo, las versiones de iOS y de la aplicación, el idioma y el país
{{#if analytics}}
- el ID de instalación con hash de las estadísticas de uso, mientras estén activadas (ver más abajo)
{{/if}}

RevenueCat también nos muestra totales: cuántas personas han abierto la aplicación, en qué países y qué se ha comprado.

**Base jurídica:** ejecución del contrato contigo (art. 6.1.b) RGPD). Sin estos datos no podemos darte la suscripción que has pagado. Para los totales es nuestro interés legítimo en saber cómo se vende la aplicación (art. 6.1.f) RGPD). RevenueCat trata los datos por cuenta nuestra como encargado del tratamiento (art. 28 RGPD).
**Plazo de conservación:** mientras uses la aplicación. Eliminamos tu registro en RevenueCat cuando nos lo pidas, salvo que la ley nos obligue a conservarlo.

{{#if analytics}}
## Estadísticas de uso

Para saber qué partes de la aplicación se usan y dónde se atascan los usuarios, la aplicación envía estadísticas de uso a TelemetryDeck (TelemetryDeck GmbH, Alemania; alojamiento en la UE).

- **Qué se envía:** eventos como «pantalla abierta» o «compra completada» con valores fijos y números, la hora, un ID de sesión aleatorio, y el idioma de la aplicación y tu ajuste de región. Nunca tu contenido, tu nombre, tu correo electrónico ni un identificador publicitario.
- **ID de instalación:** un ID aleatorio que la aplicación crea y guarda en tu dispositivo. La aplicación le aplica un hash antes de enviarlo, y TelemetryDeck le aplica otro con un valor secreto propio. Según TelemetryDeck, los datos que conserva no permiten identificarte.
- **Vínculo con las compras:** RevenueCat también recibe el ID de instalación con hash, para que podamos ver qué pasos de la aplicación llevan a una compra.
- En cada envío, tu dirección IP llega al servidor de TelemetryDeck, como en cualquier conexión a internet.

{{#if optIn}}
**Base jurídica:** tu consentimiento (art. 6.1.a) RGPD). Guardar el ID de instalación en tu dispositivo también requiere tu consentimiento (art. 5.3 de la Directiva 2002/58/CE y las leyes nacionales que la aplican). La aplicación no crea ningún ID de instalación ni envía nada hasta que aceptas en la primera pantalla. Puedes retirar tu consentimiento en cualquier momento en Ajustes, Privacidad, sin que afecte a la licitud de lo enviado antes.
{{/if}}
{{#if !optIn}}
**Base jurídica:** nuestro interés legítimo en mejorar la aplicación, su bienvenida y su oferta de suscripción (art. 6.1.f) RGPD). {{#if optOut}}Las estadísticas de uso están activadas hasta que las desactives en Ajustes, Privacidad.{{/if}}{{#if consentNone}}Esta versión de la aplicación no tiene interruptor para las estadísticas de uso.{{/if}}
{{/if}}
{{#if !consentNone}}
Cuando desactivas las estadísticas de uso, los datos aún no enviados se borran de tu dispositivo y el ID de instalación se elimina de RevenueCat.
{{/if}}
**Plazo de conservación:** TelemetryDeck guarda las estadísticas de una forma que, según indica, ya no puede vincularse contigo. Las usamos mientras ofrezcamos la aplicación.

{{/if}}
{{#if crashReports}}
## Informes de fallos

Cuando la aplicación falla o encuentra un error, envía un informe a Sentry (Functional Software, Inc., EE. UU.). Guardamos los informes en la región de datos de la UE de Sentry (Fráncfort, Alemania).

- **Qué se envía:** el error y el lugar del código donde ocurrió, la versión y el idioma de la aplicación, el modelo del dispositivo, la versión de iOS, detalles técnicos como la memoria libre y las pantallas abiertas justo antes del error. El texto que podría proceder de tu contenido se elimina antes del envío. Sin capturas de pantalla, sin ID de cuenta, sin correo electrónico.
- Sentry recibe tu dirección IP con cada informe. Hemos configurado Sentry para que no la guarde.

{{#if optIn}}
**Base jurídica:** tu consentimiento (art. 6.1.a) RGPD; para guardar y leer datos en tu dispositivo, también el art. 5.3 de la Directiva 2002/58/CE). La aplicación no envía informes hasta que aceptas en la primera pantalla. Puedes retirar tu consentimiento en cualquier momento en Ajustes, Privacidad, sin que afecte a la licitud de lo enviado antes.
{{/if}}
{{#if !optIn}}
**Base jurídica:** nuestro interés legítimo en encontrar y corregir errores (art. 6.1.f) RGPD). {{#if optOut}}Los informes de fallos están activados hasta que los desactives en Ajustes, Privacidad.{{/if}}{{#if consentNone}}Esta versión de la aplicación no tiene interruptor para los informes de fallos.{{/if}}
{{/if}}
Sentry trata los informes por cuenta nuestra como encargado del tratamiento (art. 28 RGPD).
**Plazo de conservación:** Sentry borra los informes a más tardar a los 90 días.

{{/if}}
{{#if updates}}
## Actualizaciones de la aplicación

Al arrancar, la aplicación pregunta al servidor de actualizaciones de Expo (650 Industries, Inc., EE. UU.) si hay una versión más reciente de su código. La solicitud contiene un ID aleatorio guardado en tu dispositivo (permite que una actualización llegue primero a una parte de los dispositivos), la plataforma y la versión de la aplicación. Expo ve tu dirección IP.

**Base jurídica:** nuestro interés legítimo en entregar correcciones de forma rápida y segura (art. 6.1.f) RGPD). No usamos estos datos para nada más ni los guardamos nosotros.

{{/if}}
{{#if auth}}
## Cuenta y copia en la nube

La cuenta es opcional. Si inicias sesión, usamos Supabase (Supabase, Inc., EE. UU.; nuestro proyecto guarda los datos en la UE) para la cuenta y tus copias en la nube.

- **Qué guardamos:** tu correo electrónico, tu nombre si inicias sesión con Apple y lo compartes, un ID de usuario, el idioma de la aplicación y tus 5 últimas copias en la nube. Una copia contiene el contenido de la aplicación. Con «Iniciar sesión con Apple» puedes compartir una dirección de reenvío privada en lugar de tu correo real.
- Enviamos los códigos de inicio de sesión a tu correo electrónico. Supabase ve tu dirección IP cuando la aplicación se conecta.

**Base jurídica:** ejecución del contrato contigo (art. 6.1.b) RGPD): pediste una cuenta y copias en la nube. Supabase trata los datos por cuenta nuestra como encargado del tratamiento (art. 28 RGPD).
**Plazo de conservación:** hasta que elimines tu cuenta. Al eliminarla se borran tu cuenta, tu perfil{{#if remotePush}}, tus tokens push{{/if}} y todas tus copias en la nube. Cómo hacerlo: [Eliminar tu cuenta]({{accountDeletionUrl}}).

{{/if}}
{{#if remotePush}}
## Notificaciones push

Solo si activas las notificaciones push en Ajustes, Cuenta y las permites en iOS. La aplicación obtiene entonces un token push de Expo (650 Industries, Inc., EE. UU.), que funciona con el servicio push de Apple, y lo guarda con tu ID de usuario y el idioma de la aplicación en nuestro proyecto de Supabase. Enviamos las notificaciones a través de Expo, que las pasa a Apple.

**Base jurídica:** tu consentimiento (art. 6.1.a) RGPD). Puedes retirarlo en cualquier momento desactivando las notificaciones push en Ajustes, Cuenta.
**Plazo de conservación:** borramos el token cuando desactivas las notificaciones push, cierras sesión o eliminas tu cuenta, o cuando el servicio push indica que ya no es válido.

{{/if}}
## Correos que nos envías

Cuando nos escribes, usamos tu correo electrónico y tu mensaje para responderte. Cuando escribes desde la aplicación, esta añade su versión, el modelo de tu dispositivo, tu versión de iOS y tu idioma. Lo ves antes de enviarlo y puedes borrarlo.

**Base jurídica:** ejecución del contrato (art. 6.1.b) RGPD) para preguntas sobre tu compra{{#if auth}} o tu cuenta{{/if}}; en los demás casos, nuestro interés legítimo en responderte (art. 6.1.f) RGPD).
**Plazo de conservación:** hasta que tu consulta esté resuelta y no se esperen más preguntas.

## Este sitio web

Estas páginas no usan cookies ni herramientas de analítica. Para servir las páginas, nuestro proveedor de alojamiento trata tu dirección IP en los registros del servidor{{#if websiteHost}} (alojamiento: {{websiteHost}}){{/if}}. Base jurídica: nuestro interés legítimo en un sitio web seguro (art. 6.1.f) RGPD).

## Destinatarios y transferencias fuera de la UE

- Apple Distribution International Ltd. (Irlanda) para las compras, como responsable independiente. Apple transfiere datos a Apple Inc. en EE. UU. con base en las cláusulas contractuales tipo de la UE.
- RevenueCat, Inc. (EE. UU.): transferencias con base en las cláusulas contractuales tipo de la UE.
{{#if analytics}}
- TelemetryDeck GmbH (Alemania): sin transferencias fuera de la UE.
{{/if}}
{{#if crashReports}}
- Functional Software, Inc. (Sentry, EE. UU.): datos guardados en la UE. Sentry está certificado en el Marco de Privacidad de Datos UE-EE. UU. (decisión de adecuación de la Comisión Europea) y usa además las cláusulas contractuales tipo de la UE.
{{/if}}
{{#if auth}}
- Supabase, Inc. (EE. UU.): datos guardados en la UE, transferencias con base en las cláusulas contractuales tipo de la UE.
{{/if}}
{{#if expo}}
- 650 Industries, Inc. (Expo, EE. UU.): certificado en el Marco de Privacidad de Datos UE-EE. UU.
{{/if}}
- Nuestro proveedor de alojamiento y nuestro proveedor de correo: si tratan datos fuera de la UE, lo hacen con base en una decisión de adecuación de la Comisión Europea o en las cláusulas contractuales tipo de la UE.

Puedes pedirnos una copia de las cláusulas contractuales tipo en {{businessEmail}}.

## Tus derechos

Tienes derecho a:

- acceder a tus datos y obtener una copia (art. 15 RGPD)
- rectificar los datos inexactos (art. 16 RGPD)
- suprimir tus datos (art. 17 RGPD)
- limitar el tratamiento (art. 18 RGPD)
- recibir tus datos en un formato estructurado, de uso común y lectura mecánica (art. 20 RGPD)
- retirar un consentimiento en cualquier momento, con efectos para el futuro (art. 7.3 RGPD)
- presentar una reclamación ante una autoridad de control, en particular en el país de la UE donde vives o trabajas o donde se produjo la infracción (art. 77 RGPD); en España, la Agencia Española de Protección de Datos (AEPD). [Lista de autoridades de la UE](https://www.edpb.europa.eu/about-edpb/about-edpb/members_en)

**Derecho de oposición (art. 21 RGPD):** cuando tratamos tus datos con base en nuestro interés legítimo, puedes oponerte en cualquier momento por motivos relacionados con tu situación particular. {{#if privacySwitches}}Para las estadísticas de uso y los informes de fallos, los interruptores de Ajustes, Privacidad lo hacen al instante. {{/if}}Para oponerte, escribe a {{businessEmail}}.

La mayoría de los datos descritos aquí no están vinculados a tu nombre ni a tu correo electrónico. Para encontrar tus datos, podemos pedirte detalles como la fecha de una compra. Respondemos en el plazo de un mes.

## ¿Tienes que facilitar datos?

No. No necesitas darnos ningún dato personal para usar la aplicación. Sin los datos de compra, sin embargo, no podemos ofrecer una suscripción{{#if auth}}, y sin correo electrónico o «Iniciar sesión con Apple» no puedes crear una cuenta{{/if}}. No tomamos decisiones basadas únicamente en el tratamiento automatizado, incluida la elaboración de perfiles, que produzcan efectos jurídicos en ti o te afecten de forma similarmente significativa (art. 22 RGPD).

## Menores

La aplicación no está dirigida a menores. No pregunta la fecha de nacimiento a nadie.

En algunos lugares, por ejemplo en Texas y California, la ley nos obliga a comprobar el rango de edad de quien usa la aplicación. Solo allí la aplicación se lo pide al iPhone. El iPhone comunica únicamente el rango de edad de la cuenta de Apple, por ejemplo «menos de 13 años», y nunca la fecha de nacimiento. En algunos países te pregunta antes si puede compartirlo. La aplicación usa el rango de edad solo para cumplir esas leyes, no lo guarda y no nos lo envía.

{{#if privacySwitches}}
Si el iPhone indica que esta persona tiene menos de 13 años, la aplicación no pregunta nada sobre las estadísticas de uso ni los informes de errores y no los envía. Tampoco abre por sí sola la oferta de suscripción ni pide una valoración. En ese caso, las empresas mencionadas en esta política reciben solo los demás datos descritos más arriba. Aparte de eso, no recogemos a sabiendas datos de menores de 13 años.
{{/if}}
{{#if !privacySwitches}}
Si el iPhone indica que esta persona tiene menos de 13 años, la aplicación no abre por sí sola la oferta de {{appName}} Pro ni pide una valoración. En ese caso, las empresas mencionadas en esta política reciben solo lo que se describe más arriba. Aparte de eso, no recogemos a sabiendas datos de menores de 13 años.
{{/if}}

## Usuarios fuera de la UE

Si vives en el Reino Unido, el UK GDPR te da los mismos derechos y también puedes reclamar ante la autoridad británica de protección de datos. Vivas donde vivas, puedes ejercer los derechos anteriores escribiendo a {{businessEmail}}.

## Cambios

Actualizamos esta política cuando cambian la aplicación, nuestros proveedores o la ley. La versión vigente está siempre en esta página.
