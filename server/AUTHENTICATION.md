# Autenticação com Cookies HTTP-Only

## Visão Geral

Este sistema implementa autenticação JWT usando cookies HTTP-only, proporcionando maior segurança em comparação com o armazenamento de tokens em localStorage ou sessionStorage.

## Como Funciona

### 1. Login (`POST /auth/login`)

- O usuário envia email e senha
- Se as credenciais forem válidas, o servidor:
    - Gera um JWT token
    - Define um cookie HTTP-only com o token
    - Retorna uma resposta de sucesso (sem expor o token)

### 2. Autenticação Automática

- O `AuthGuard` verifica automaticamente:
    1. Primeiro: Cookie HTTP-only (`access_token`)
    2. Fallback: Header Authorization (`Bearer token`)
- O token é validado e o usuário é anexado ao request

### 3. Verificação de Status (`GET /auth/me`)

- Endpoint para verificar se o usuário está autenticado
- Retorna informações do usuário (sem a senha)
- Útil para verificação de estado no front-end

### 4. Logout (`POST /auth/logout`)

- Remove o cookie HTTP-only
- Invalida a sessão do usuário

## Configuração de Segurança

### Cookies HTTP-Only

```typescript
res.cookie('access_token', token, {
    httpOnly: true, // Não acessível via JavaScript
    secure: NODE_ENV === 'production', // HTTPS apenas em produção
    sameSite: 'strict', // Proteção CSRF
    maxAge: 24 * 60 * 60 * 1000, // 24 horas
    path: '/', // Disponível em toda aplicação
});
```

### CORS

- Configurado para permitir cookies (`credentials: true`)
- Origens específicas definidas (não aceita `*` quando cookies estão habilitados)

## Vantagens dos Cookies HTTP-Only

1. **Segurança contra XSS**: JavaScript não pode acessar o cookie
2. **Transmissão Automática**: Enviado automaticamente em todas as requisições
3. **Proteção CSRF**: Configuração `sameSite: 'strict'`
4. **Expiração Automática**: `maxAge` controla tempo de vida
5. **HTTPS em Produção**: Flag `secure` garante transmissão segura

## Compatibilidade

O sistema mantém compatibilidade com autenticação via header Authorization, permitindo:

- Uso por clientes que não suportam cookies
- Testes via ferramentas como Postman/Insomnia
- APIs para mobile apps

## Endpoints de Autenticação

| Método | Endpoint       | Descrição                      |
| ------ | -------------- | ------------------------------ |
| POST   | `/auth/login`  | Realizar login (define cookie) |
| POST   | `/auth/logout` | Fazer logout (remove cookie)   |
| GET    | `/auth/me`     | Verificar usuário autenticado  |

## Exemplo de Uso no Front-end

```javascript
// Login
const login = async (email, password) => {
    const response = await fetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // Importante: inclui cookies
        body: JSON.stringify({ email, password }),
    });
    return response.json();
};

// Verificar autenticação
const checkAuth = async () => {
    const response = await fetch('/auth/me', {
        credentials: 'include', // Importante: inclui cookies
    });
    return response.json();
};

// Logout
const logout = async () => {
    const response = await fetch('/auth/logout', {
        method: 'POST',
        credentials: 'include', // Importante: inclui cookies
    });
    return response.json();
};
```

## Configuração do Axios (se usado)

```javascript
// Configurar axios para sempre enviar cookies
axios.defaults.withCredentials = true;

// Ou por requisição
axios.get('/auth/me', { withCredentials: true });
```
