$(function () {
    $(document).on('click', '.requestSurvey', function () {

        let idft = $(this).data('idft');
        let email = $(this).data('email');

        if (email == "") {
            top.notification({
                message: "El destino no tiene configurado el E-mail",
                type: 'error'
            });

            return false;
        }

        top.confirm({
            id: 'question',
            type: 'warning',
            message: '¿Se le solicitará calificación a (' + email + ')?',
            position: 'center',
            timeout: 0,
            overlay: true,
            overlayClose: true,
            closeOnEscape: true,
            closeOnClick: true,
            buttons: [
                [
                    '<button><b>SOLICITAR</b></button>',
                    function (instance, toast) {
                        instance.hide({
                                transitionOut: 'fadeOut'
                            },
                            toast,
                            'button'
                        );

                        top.$.ajax({
                            url: `/api/pqr/answers/${idft}/requestSurveyByEmail`,
                        }).done(() => {
                            // El correo queda en cola: sale en segundo plano.
                            top.notification({
                                message: top.translate('pqr.calificacion_en_cola'),
                                type: 'success'
                            });
                        }).fail(jqXHR => {
                            top.notification({
                                message: jqXHR.responseJSON?.message ?? top.translate('g.error_inesperado'),
                                type: 'error'
                            });
                        });
                    },
                    true
                ],
                [
                    '<button>CANCELAR</button>',
                    function (instance, toast) {
                        instance.hide({
                                transitionOut: 'fadeOut'
                            },
                            toast,
                            'button'
                        );
                    },
                    true
                ]
            ]
        });

    });

});
