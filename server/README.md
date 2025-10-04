# Guia para Rodar o Back-end da Aplicação

Este documento explica como configurar e executar o back-end da nossa
aplicação em sua máquina local.

---

## 1. Configurar variáveis de ambiente

Antes de tudo, copie o conteúdo do arquivo `.env.example` e crie um novo
arquivo chamado `.env` na raiz do projeto.\
Esse arquivo conterá as variáveis de ambiente necessárias para rodar a
aplicação.

```bash
cp .env.example .env
```

---

## 2. Subir containers com Docker

Certifique-se de ter o **Docker** instalado e rodando.\
Em seguida, suba os serviços definidos no `docker-compose.yml`:

```bash
docker compose up -d
```

---

## 3. Gerar cliente do Prisma

Agora, rode o comando para gerar o cliente Prisma.\
⚠️ **Atenção:** Na primeira vez que você for testar, **não crie uma nova
migração**, apenas rode o comando abaixo para utilizar as que já
existem.

```bash
npx prisma generate
```

Se precisar aplicar migrações existentes no banco, rode:

```bash
npx prisma migrate deploy
```

---

## 4. Rodar a aplicação

Por fim, execute o back-end em modo de desenvolvimento:

```bash
npm run start:dev
```

A aplicação será iniciada na porta configurada no arquivo `.env` (por
padrão, **http://localhost:3000**).

---
