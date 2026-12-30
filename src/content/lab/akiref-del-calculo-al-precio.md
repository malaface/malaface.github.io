---
title: "Akiref: del formulario que no guardaba nada a un precio visible"
description: "Qué cambió en el sitio de un negocio de aire acondicionado y refrigeración para dejar de perder solicitudes y responder antes la pregunta del precio."
publishedAt: 2026-12-30
section: lab
category: product-building
tags: [desarrollo-de-producto, calidad, toma-de-decisiones]
featured: true
draft: false
---

[Akiref](https://akiref.com/) es un proyecto propio de aire acondicionado y refrigeración en Guadalajara y Zapopan. Conozco el oficio, así que lo uso para probar ideas antes de recomendarlas. Este caso cuenta decisiones de diseño, no resultados de un cliente.

## El problema que nadie veía

El formulario de contacto respondía «Mensaje enviado», pero el mensaje no se guardaba en ningún lugar. El sitio validaba los datos, mostraba la confirmación y ahí terminaba todo.

Ese tipo de falla es difícil de descubrir porque no parece una falla. Quien escribe cree que pronto le van a responder. El negocio sólo nota que llegan pocas consultas y puede concluir que nadie visita la página.

La primera corrección fue la menos vistosa: guardar cada solicitud, avisar por correo a quien atiende y reunir todo en una bandeja con seguimiento. No tenía sentido atraer más visitas mientras las consultas se perdían.

## La pregunta que el sitio no respondía

Resuelto eso, quedaba otro hueco. El sitio explicaba bien los servicios, pero quien quería una idea del costo tenía que dejar sus datos y esperar una llamada.

La respuesta fue un cotizador sin registro. Pide datos que la persona ya conoce, como medidas y uso del espacio, y hace el cálculo de ingeniería por detrás.

## Por qué cambió lo que se muestra

La primera versión enseñaba la capacidad estimada del equipo. Era un dato correcto, pero contestaba la pregunta del técnico y no la del cliente. Casi nadie llega preguntando cuántas toneladas de refrigeración necesita; llega preguntando cuánto le va a costar.

Hoy el cotizador reparte la información según quién la usa:

- **La persona que cotiza** ve desde cuánto cuesta la instalación antes de dejar sus datos, cuando se trata de aire acondicionado en una casa, oficina o local.
- **Quien atiende** recibe el cálculo completo, lo revisa y responde con la capacidad, el equipo y el precio final.
- **Una cámara fría** no muestra una cifra automática, porque todavía no hay una base suficiente para darla con honestidad.

Los precios publicados incluyen IVA y las condiciones aparecen junto a la cifra.

## Lo que se decidió no prometer

El sitio anterior hablaba de emergencias a cualquier hora sin una guardia que lo sostuviera. Ese texto se retiró. Ahora indica hasta qué hora conviene escribir para intentar una visita el mismo día y aclara cuándo no hay servicio.

Lo que aún no está confirmado tampoco se anuncia. Una página puede tener listo el espacio para un dato y no mostrarlo hasta que alguien pueda responder por él.

## Qué se puede reutilizar

1. **Comprueba el recorrido completo.** Una confirmación en pantalla no demuestra que alguien haya recibido el mensaje.
2. **Contesta la pregunta del cliente.** El dato técnico puede ser exacto y aun así no servirle para decidir.
3. **Muestra el alcance de cada cifra.** Un «desde» necesita decir qué incluye y quién confirma el precio final.
4. **Deja vacío lo que no puedas sostener.** Es más fácil agregar una promesa después que retirarla.

## Lo que falta medir

El sitio ya puede seguir una solicitud desde que llega hasta que se cierra. Todavía no publico tasas ni comparaciones porque no hay datos suficientes para sacar una conclusión. Cuando los haya, este texto se actualizará.

Si tu negocio recibe consultas por varios medios, el siguiente paso útil es definir [un flujo claro para no perder prospectos](/blog/flujo-claro-para-no-perder-prospectos/).
