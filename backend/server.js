require("dotenv").config();

const express = require("express");
const path = require("path");
const { Pool } = require("pg");

const app = express();

const PORT = process.env.PORT || 3000;

/* =====================================================
   POSTGRESQL
===================================================== */

const pool = new Pool({
    host: process.env.DB_HOST,

    port: Number(
        process.env.DB_PORT || 5432
    ),

    database: process.env.DB_NAME,

    user: process.env.DB_USER,

    password: process.env.DB_PASSWORD,

    max: 10,

    idleTimeoutMillis: 30000,

    connectionTimeoutMillis: 5000
});

/* =====================================================
   MIDDLEWARE
===================================================== */

app.use(
    express.json()
);

app.use(
    express.urlencoded({
        extended: false
    })
);

/* Arquivos do convite */

app.use(
    express.static(
        path.join(
            __dirname,
            "public"
        )
    )
);

/* =====================================================
   TESTAR BANCO
===================================================== */

app.get(
    "/api/saude",
    async (req, res) => {

        try {

            await pool.query(
                "SELECT 1"
            );

            res.json({
                ok: true,
                banco: "conectado"
            });

        } catch (error) {

            console.error(
                "Erro no PostgreSQL:",
                error
            );

            res.status(500).json({

                ok: false,

                banco: "indisponível"

            });
        }
    }
);

/* =====================================================
   CONFIRMAR PRESENÇA
===================================================== */

app.post(
    "/api/confirmacoes",
    async (req, res) => {

        try {

            /* =================================================
               RECEBER E LIMPAR DADOS
            ================================================= */

            const nome =
                String(
                    req.body.nome || ""
                )
                    .trim()
                    .replace(/\s+/g, " ")
                    .slice(0, 100);


            const sobrenome =
                String(
                    req.body.sobrenome || ""
                )
                    .trim()
                    .replace(/\s+/g, " ")
                    .slice(0, 100);


            const whatsapp =
                String(
                    req.body.whatsapp || ""
                )
                    .replace(/\D/g, "")
                    .slice(0, 20);


            /* =================================================
               VALIDAÇÕES
            ================================================= */

            if (nome.length < 2) {

                return res.status(400).json({

                    ok: false,

                    mensagem:
                        "Informe um nome válido."

                });
            }


            if (sobrenome.length < 2) {

                return res.status(400).json({

                    ok: false,

                    mensagem:
                        "Informe um sobrenome válido."

                });
            }


            if (
                whatsapp.length !== 10 &&
                whatsapp.length !== 11
            ) {

                return res.status(400).json({

                    ok: false,

                    mensagem:
                        "Informe um WhatsApp válido."

                });
            }


            /* =================================================
               INSERT
            ================================================= */

            const sql = `
                INSERT INTO confirmacoes_presenca
                (
                    nome,
                    sobrenome,
                    whatsapp
                )
                VALUES
                (
                    $1,
                    $2,
                    $3
                )
                RETURNING
                    id,
                    nome,
                    sobrenome,
                    whatsapp,
                    confirmado_em
            `;


            /* =================================================
               EXECUTAR INSERT
            ================================================= */

            try {

                const resultado =
                    await pool.query(
                        sql,
                        [
                            nome,
                            sobrenome,
                            whatsapp
                        ]
                    );


                /* =================================================
                   SUCESSO
                ================================================= */

                return res.status(201).json({

                    ok: true,

                    mensagem:
                        "Presença confirmada!",

                    confirmacao:
                        resultado.rows[0]

                });

            } catch (error) {

                /* =================================================
                   PESSOA JÁ CADASTRADA
                ================================================= */

                if (
                    error.code == "23505"
                ) {

                    return res.status(409).json({

                        ok: false,

                        duplicado: true,

                        mensagem:
                            "Esta pessoa já confirmou presença."

                    });
                }


                /* =================================================
                   OUTRO ERRO DO BANCO
                ================================================= */

                console.error(
                    "Erro ao executar INSERT:",
                    error
                );


                return res.status(500).json({

                    ok: false,

                    mensagem:
                        "Não foi possível registrar sua confirmação."

                });
            }

        } catch (error) {

            /* =================================================
               ERRO GERAL
            ================================================= */

            console.error(
                "Erro na confirmação:",
                error
            );


            return res.status(500).json({

                ok: false,

                mensagem:
                    "Ocorreu um erro ao processar sua confirmação."

            });
        }
    }
);

/* =====================================================
   INICIAR SERVIDOR
===================================================== */

app.listen(
    PORT,
    () => {

        console.log(
            `Servidor iniciado em http://localhost:${PORT}`
        );

    }
);
