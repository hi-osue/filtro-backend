export function htmlCorreo(data) {
	let mensaje;
	if (data.detalle_soporte.detalle_soporte_link == null || data.detalle_soporte.detalle_soporte_link == '') {
		mensaje = `
        <p>${data.detalle_soporte.detalle_soporte_mensaje}</p>
        `;
	} else {
		mensaje = `
        ${data.detalle_soporte.detalle_soporte_mensaje}
        <p>Link acceso: <a href="${data.detalle_soporte.detalle_soporte_link}">aquí</a></p>`;
	}
	const mensajeEnviar = `
                  <div
              style="width: 100%; max-width: 800px; background-color: #ffffff; padding: 20px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
              <!-- Header Anterior
              <div
                  style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #ddd; padding-bottom: 20px; margin-bottom: 20px;">
                  <div style="width: 50%; display: flex; justify-content: flex-start; align-items: center;">
                      <img src="https://begroupec.com/bienvenido-amelia-images/amelia_UZE.png" style="height: 80px;"
                          alt="Logo">
                  </div>
                  <div style="text-align: center; font-size: 18px; font-weight: bold; color: #333;">
                      <img class="adapt-img"
                          src="https://zgtorq.stripocdn.email/content/guids/CABINET_6311feda1ed93a6330127d443045cb8bbfa0e8a0d3fb2b57b8cbe8c154cc3bbf/images/logos_be_group_6_bGT.png"
                          alt style="display:block;border:0;outline:none;text-decoration:none;-ms-interpolation-mode:bicubic"
                          height="120">
                      <p style="margin: 0; font-size: 16px; color: #0b5394;">INFORME DE SOPORTE</p>
                  </div>
                  <div style="width: 50%; display: flex; justify-content: flex-end; align-items: center;">
                      <img src="https://begroupec.com/bienvenido-amelia-images/logo_begroup.png" style="height: 80px;"
                          alt="Logo">
                  </div>
              </div> -->

              <!-- Header -->
              <div style="display: flex; justify-content: center; align-items: center; border-bottom: 2px solid #ddd; padding-bottom: 20px; margin-bottom: 20px;">
                  <!-- Logo centrado -->
                  <div style="text-align: center; font-size: 18px; font-weight: bold; color: #333;">
                      <img class="adapt-img"
                          src="https://zgtorq.stripocdn.email/content/guids/CABINET_6311feda1ed93a6330127d443045cb8bbfa0e8a0d3fb2b57b8cbe8c154cc3bbf/images/logos_be_group_6_bGT.png"
                          alt style="display:block;border:0;outline:none;text-decoration:none;-ms-interpolation-mode:bicubic"
                          height="120">
                      <p style="margin: 0; font-size: 16px; color: #0b5394;">INFORME DE SOPORTE</p>
                  </div>
              </div>

              <!-- N Ticket -->
              <div style="margin-bottom: 20px;">
                  <p style="font-size: 18px; font-weight: bold; color: #333;">N° TICKET: ${ data.soporte_id }</p>
              </div>

              <!-- Tabla de datos -->
              <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                  <tr style="background-color: #f2f2f2;">
                      <th
                          style="padding: 10px; text-align: left; border: 1px solid #ddd; font-weight: bold; word-wrap: break-word; max-width: 40px;">
                          Ruc:</th>
                      <td style="padding: 10px; border: 1px solid #ddd; word-wrap: break-word;max-width: 500px;">
                          ${ data.soporte_ruc }</td>
                  </tr>
                  <tr>
                      <th
                          style="padding: 10px; text-align: left; border: 1px solid #ddd; font-weight: bold; word-wrap: break-word; max-width: 40px;">
                          Razón Social:</th>
                      <td style="padding: 10px; border: 1px solid #ddd; word-wrap: break-word;max-width: 500px;">
                          ${ data.soporte_cliente_nombre }</td>
                  </tr>
              </table>

              <!-- Asunto -->
              <div style="margin-bottom: 20px;">
                  <p style="font-size: 18px; color: #333;"><strong> ASUNTO:</strong> ${data.soporte_id} - ${
                      data.soporte_asunto == 'stec' ? 'Soporte Técnico' : 
                      data.soporte_asunto == 'sdev' ? 'Solicitud de Desarrollo' : 
                      data.soporte_asunto == 'cptn' ? 'Capacitacion' : 
                      data.soporte_asunto == 'trmt' ?
                      'Trámites' : 'Administrativo'}
                  </p>
              </div>

              <!-- Tabla de SOLICITUD -->
              <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                  <tr style="background-color: #f2f2f2;">
                      <th
                          style="padding: 10px; text-align: left; border: 1px solid #ddd; font-weight: bold; word-wrap: break-word; max-width: 29px;">
                          Solicitud:</th>
                      <td style="padding: 10px; border: 1px solid #ddd; word-wrap: break-word;max-width: 500px;">
                          ${ data.soporte_mensaje }
                      </td>
                  </tr>
              </table>

              <!-- asesor -->
              <div style="margin-bottom: 20px;">
                  <p style="font-size: 18px; color: #333;"><strong> ASESOR:</strong>
                      ${data.usuarios.usuario_nombre}
                  </p>
              </div>

              <!-- Tabla de respuesta -->
              <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                  <tr style="background-color: #f2f2f2;">
                      <th
                          style="padding: 10px; text-align: left; border: 1px solid #ddd; font-weight: bold; word-wrap: break-word; max-width: 6px;">
                          Respuesta:</th>
                      <td style="padding: 10px; border: 1px solid #ddd; word-wrap: break-word;max-width: 500px;">
                          ${mensaje}
                      </td>
                  </tr>
              </table>

              <!-- Redes Sociales -->
              <div style="background-color: rgba(25, 64, 154, 0.9); padding: 20px; text-align: center;">
                  <!-- <p style="color: #ffffff; font-size: 16px; line-height: 1.5;">¡TE INVITAMOS A SEGUIRNOS EN TODAS NUESTRAS
                      REDES SOCIALES!</p> -->
                  <p style="color: #ffffff; font-size: 14px; line-height: 1.5;">
                      <em style="color: #ffffff;">Begroup, somos innovación y tecnología.</em><br><br><strong style="color: #ffffff;">CONTACTO: 022762190 -
                      0986069719<br>¡SÍGUENOS!</strong><br>
                  </p>
                  <div style="text-align: center; margin-top: 10px;background-color: #ffffffec;padding: 5px; border-radius: 8px;">
                      <!-- Facebook -->
                      <a href="https://www.facebook.com/people/Be-Group/100064120628159/"
                          style="margin: 0 10px; text-decoration: none;">
                          <img src="https://zgtorq.stripocdn.email/content/assets/img/social-icons/logo-colored-bordered/facebook-logo-colored-bordered.png" width="32"
                              alt="Facebook">
                      </a>
                      <!-- Youtube -->
                      <a href="https://www.youtube.com/channel/UCz_BPT_OuR2h8auj9TKX8hA/playlists"
                          style="margin: 0 10px; text-decoration: none;">
                          <img src="https://zgtorq.stripocdn.email/content/assets/img/social-icons/logo-colored-bordered/youtube-logo-colored-bordered.png" width="32"
                              alt="YouTube">
                      </a>
                      <!-- Linkedin -->
                      <a href="https://www.linkedin.com/feed/update/urn:li:activity:6991794310417391616?updateEntityUrn=urn%3Ali%3Afs_feedUpdate%3A%28V2%2Curn%3Ali%3Aactivity%3A6991794310417391616%29"
                          style="margin: 0 10px; text-decoration: none;">
                          <img src="https://zgtorq.stripocdn.email/content/assets/img/social-icons/logo-colored-bordered/linkedin-logo-colored-bordered.png" width="32"
                              alt="LinkedIn">
                      </a>
                      <!-- Tiktok -->
                      <a href="https://cutt.ly/dMt2vrq" style="margin: 0 10px; text-decoration: none;">
                          <img src="https://zgtorq.stripocdn.email/content/assets/img/social-icons/logo-colored-bordered/tiktok-logo-colored-bordered.png" width="32"
                              alt="TikTok">
                      </a>
                      <!-- WhatsApp -->
                      <a href="https://api.whatsapp.com/send?phone=593986069719" style="margin: 0 10px; text-decoration: none;">
                          <img src="https://zgtorq.stripocdn.email/content/assets/img/messenger-icons/logo-colored-bordered/whatsapp-logo-colored-bordered.png" width="32"
                              alt="WhatsApp">
                      </a>
                      <!-- instagram  -->
                      <a href="https://cutt.ly/GMt2zTw" style="margin: 0 10px; text-decoration: none;">
                          <img src="https://zgtorq.stripocdn.email/content/assets/img/social-icons/logo-colored-bordered/instagram-logo-colored-bordered.png" width="32"
                              alt="Instagram">
                      </a>
                      <!-- Web  -->
                      <a href="http://www.begroupec.com/" style="margin: 0 10px; text-decoration: none;">
                          <img src="https://zgtorq.stripocdn.email/content/assets/img/other-icons/logo-colored-bordered/link-logo-colored-bordered.png" width="32"
                              alt="Website">
                      </a>
                  </div>
              </div>

              </div>
  `;

	return mensajeEnviar;
}

export function correoInfoAsesorTicket(data) {

	const mensajeEnviar = `<!DOCTYPE html>
                        <html lang="es">

                        <head>
                            <meta charset="UTF-8">
                            <meta name="viewport" content="width=device-width, initial-scale=1.0">
                            <title>Comprobante Electrónico</title>
                            <style type="text/css">
                                #outlook a {
                                    padding: 0;
                                }

                                .es-button {
                                    mso-style-priority: 100 !important;
                                    text-decoration: none !important;
                                }

                                a[x-apple-data-detectors] {
                                    color: inherit !important;
                                    text-decoration: none !important;
                                    font-size: inherit !important;
                                    font-family: inherit !important;
                                    font-weight: inherit !important;
                                    line-height: inherit !important;
                                }

                                .es-desk-hidden {
                                    display: none;
                                    float: left;
                                    overflow: hidden;
                                    width: 0;
                                    max-height: 0;
                                    line-height: 0;
                                    mso-hide: all;
                                }

                                [data-ogsb] .es-button {
                                    border-width: 0 !important;
                                    padding: 10px 20px 10px 20px !important;
                                }

                                @media only screen and (max-width:600px) {
                                    * {
                                        line-height: 150% !important;
                                    }

                                    h1,
                                    h2,
                                    h3 {
                                        text-align: left !important;
                                        font-size: 24px !important;
                                    }

                                    .es-header-body p,
                                    .es-content-body p,
                                    .es-footer-body p {
                                        font-size: 14px !important;
                                    }

                                    .es-button {
                                        width: 100% !important;
                                    }
                                }
                            </style>
                        </head>

                        <body
                            style="font-family: 'Arial', sans-serif; background-color: #f4f4f4; color: #333; margin: 0; padding: 0; display: flex; justify-content: center; align-items: center; min-height: 100vh;">



                            <div
                                style="width: 100%; max-width: 800px; background-color: #ffffff; padding: 20px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                                <!-- Header -->
                                <div style="display: flex; justify-content: center; align-items: center; border-bottom: 2px solid #ddd; padding-bottom: 20px; margin-bottom: 20px;">
                                    <!-- Logo centrado -->
                                    <div style="text-align: center; font-size: 18px; font-weight: bold; color: #333;">
                                        <img class="adapt-img"
                                            src="https://zgtorq.stripocdn.email/content/guids/CABINET_6311feda1ed93a6330127d443045cb8bbfa0e8a0d3fb2b57b8cbe8c154cc3bbf/images/logos_be_group_6_bGT.png"
                                            alt style="display:block;border:0;outline:none;text-decoration:none;-ms-interpolation-mode:bicubic;justify-content: center; align-items: center;"
                                            height="120">
                                        <p style="margin: 0; font-size: 16px; color: #0b5394;">INFORME DE SOPORTE</p>
                                    </div>
                                </div>
                                

                                <!-- N Ticket -->
                                <div style="margin-bottom: 20px;">
                                    <p style="font-size: 18px; font-weight: bold; color: #333;">N° TICKET: ${data.soporte_id} - Ticket Enviado
                                        por ${data.usuarios.usuario_nombre}
                                    </p>
                                </div>

                                <!-- Tabla de datos -->
                                <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                                    <tr style="background-color: #f2f2f2;">
                                        <th
                                            style="padding: 10px; text-align: left; border: 1px solid #ddd; font-weight: bold; word-wrap: break-word; max-width: 40px;">
                                            Ruc:</th>
                                        <td style="padding: 10px; border: 1px solid #ddd; word-wrap: break-word;max-width: 500px;">
                                            ${ data.soporte_ruc }</td>
                                    </tr>
                                    <tr>
                                        <th
                                            style="padding: 10px; text-align: left; border: 1px solid #ddd; font-weight: bold; word-wrap: break-word; max-width: 40px;">
                                            Razón Social:</th>
                                        <td style="padding: 10px; border: 1px solid #ddd; word-wrap: break-word;max-width: 500px;">
                                            ${ data.soporte_cliente_nombre }</td>
                                    </tr>
                                </table>

                                <!-- Redes Sociales -->
                                <div style="background-color: rgba(25, 64, 154, 0.9); padding: 20px; text-align: center;">
                                    <!-- <p style="color: #ffffff; font-size: 16px; line-height: 1.5;">¡TE INVITAMOS A SEGUIRNOS EN TODAS NUESTRAS
                                        REDES SOCIALES!</p> -->
                                    <p style="color: #ffffff; font-size: 14px; line-height: 1.5;">
                                        <em style="color: #ffffff;">Begroup, somos innovación y tecnología.</em><br><br><strong style="color: #ffffff;">CONTACTO: 022762190 -
                                        0986069719<br>¡SÍGUENOS!</strong><br>
                                    </p>
                                    <div style="text-align: center; margin-top: 10px;background-color: #ffffffec;padding: 5px; border-radius: 8px;">
                                        <!-- Facebook -->
                                        <a href="https://www.facebook.com/people/Be-Group/100064120628159/"
                                            style="margin: 0 10px; text-decoration: none;">
                                            <img src="https://zgtorq.stripocdn.email/content/assets/img/social-icons/logo-colored-bordered/facebook-logo-colored-bordered.png" width="32"
                                                alt="Facebook">
                                        </a>
                                        <!-- Youtube -->
                                        <a href="https://www.youtube.com/channel/UCz_BPT_OuR2h8auj9TKX8hA/playlists"
                                            style="margin: 0 10px; text-decoration: none;">
                                            <img src="https://zgtorq.stripocdn.email/content/assets/img/social-icons/logo-colored-bordered/youtube-logo-colored-bordered.png" width="32"
                                                alt="YouTube">
                                        </a>
                                        <!-- Linkedin -->
                                        <a href="https://www.linkedin.com/feed/update/urn:li:activity:6991794310417391616?updateEntityUrn=urn%3Ali%3Afs_feedUpdate%3A%28V2%2Curn%3Ali%3Aactivity%3A6991794310417391616%29"
                                            style="margin: 0 10px; text-decoration: none;">
                                            <img src="https://zgtorq.stripocdn.email/content/assets/img/social-icons/logo-colored-bordered/linkedin-logo-colored-bordered.png" width="32"
                                                alt="LinkedIn">
                                        </a>
                                        <!-- Tiktok -->
                                        <a href="https://cutt.ly/dMt2vrq" style="margin: 0 10px; text-decoration: none;">
                                            <img src="https://zgtorq.stripocdn.email/content/assets/img/social-icons/logo-colored-bordered/tiktok-logo-colored-bordered.png" width="32"
                                                alt="TikTok">
                                        </a>
                                        <!-- WhatsApp -->
                                        <a href="https://api.whatsapp.com/send?phone=593986069719" style="margin: 0 10px; text-decoration: none;">
                                            <img src="https://zgtorq.stripocdn.email/content/assets/img/messenger-icons/logo-colored-bordered/whatsapp-logo-colored-bordered.png" width="32"
                                                alt="WhatsApp">
                                        </a>
                                        <!-- instagram  -->
                                        <a href="https://cutt.ly/GMt2zTw" style="margin: 0 10px; text-decoration: none;">
                                            <img src="https://zgtorq.stripocdn.email/content/assets/img/social-icons/logo-colored-bordered/instagram-logo-colored-bordered.png" width="32"
                                                alt="Instagram">
                                        </a>
                                        <!-- Web  -->
                                        <a href="http://www.begroupec.com/" style="margin: 0 10px; text-decoration: none;">
                                            <img src="https://zgtorq.stripocdn.email/content/assets/img/other-icons/logo-colored-bordered/link-logo-colored-bordered.png" width="32"
                                                alt="Website">
                                        </a>
                                    </div>
                                </div>

                            </div>


                        </body>

                        </html>`;

	return mensajeEnviar;
}