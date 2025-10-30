# UNE AI Interview Transcription

Sistema de transcrição de entrevistas com Inteligência Artificial, desenvolvido seguindo os princípios de arquitetura limpa e padrões do NestJS.

## 🏗️ Arquitetura

O projeto segue os princípios de **Separation of Concerns** e **Dependency Injection** do NestJS:

- **Domain Layer**: Contém a lógica de negócio e entidades
- **Infrastructure Layer**: Controladores, serviços e acesso a dados
- **Application Layer**: DTOs e interfaces para transferência de dados

## 🚀 Tecnologias

### Backend
- **Framework**: NestJS (TypeScript)
- **Banco de Dados**: Supabase (PostgreSQL + Auth + Storage)
- **Fila de Jobs**: Bull/BullMQ com Redis
- **Transcrição**: Integração com serviços de IA (Deepgram, AssemblyAI, Whisper)
- **Autenticação**: JWT com Supabase Auth

### Frontend (Próximo)
- **Framework**: Next.js 14 (App Router) + React
- **UI Components**: shadcn/ui + Tailwind CSS
- **State Management**: React Query + Zustand

## 📋 Funcionalidades

### MVP Implementado
- ✅ Sistema de autenticação multitenant
- ✅ Upload de arquivos de áudio
- ✅ Processamento assíncrono com filas
- ✅ Estruturação em perguntas e respostas
- ✅ Filtros inteligentes para consulta
- ✅ Row Level Security (RLS) por organização
- ✅ API RESTful com documentação Swagger

### Próximas Implementações
- 🔄 Integração com serviços de transcrição reais
- 🔄 Frontend com Next.js 14
- 🔄 Dashboard de métricas
- 🔄 Exportação de dados

## 🛠️ Instalação

### Pré-requisitos
- Node.js 18+
- PostgreSQL (via Supabase)
- Redis

### 1. Clone o repositório
```bash
git clone <repository-url>
cd une-ai-interview-transcription
```

### 2. Instale as dependências
```bash
npm install
```

### 3. Configure as variáveis de ambiente
```bash
cp env.example .env
```

Edite o arquivo `.env` com suas configurações:
```env
# Database (Supabase)
DATABASE_HOST=your_supabase_host
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=your_password
DATABASE_NAME=postgres

# Supabase
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your_jwt_secret_key

# Application
PORT=3001
NODE_ENV=development
```

### 4. Execute as migrações
```bash
npm run typeorm:migration:run
```

### 5. Inicie a aplicação
```bash
# Desenvolvimento
npm run start:dev

# Produção
npm run build
npm run start:prod
```

## 📚 API Documentation

Acesse a documentação interativa da API em:
```
http://localhost:3001/api/docs
```

### Principais Endpoints

#### Autenticação
- `POST /api/auth/register` - Registrar usuário
- `POST /api/auth/login` - Fazer login
- `GET /api/auth/profile` - Obter perfil

#### Entrevistas
- `POST /api/interviews/upload` - Upload de áudio
- `GET /api/interviews` - Listar entrevistas com filtros
- `GET /api/interviews/:id` - Obter entrevista específica
- `GET /api/interviews/:id/question-answers` - Obter perguntas e respostas

## 🧪 Testes

```bash
# Testes unitários
npm run test

# Testes com coverage
npm run test:cov

# Testes e2e
npm run test:e2e
```

## 📊 Estrutura do Banco de Dados

### Tabelas Principais
- `organizations` - Organizações (multitenant)
- `users` - Usuários por organização
- `interviews` - Entrevistas transcritas
- `question_answers` - Perguntas e respostas estruturadas

### Relacionamentos
- Organization → Users (1:N)
- Organization → Interviews (1:N)
- Interview → QuestionAnswers (1:N)

## 🔒 Segurança

- **Row Level Security (RLS)** no Supabase
- **JWT Authentication** com expiração
- **Validação de dados** com class-validator
- **Isolamento por organização** em todas as consultas

## 🚦 Status do Projeto

### ✅ Concluído
- [x] Estrutura base do NestJS
- [x] Entidades e repositórios
- [x] Sistema de autenticação
- [x] Upload de arquivos
- [x] Processamento assíncrono
- [x] API RESTful
- [x] Testes unitários

### 🔄 Em Desenvolvimento
- [ ] Integração com serviços de transcrição
- [ ] Frontend com Next.js
- [ ] Dashboard de métricas

### 📋 Próximos Passos
- [ ] Deploy em produção
- [ ] Monitoramento e logs
- [ ] Otimizações de performance

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto é privado e proprietário da UNE.

## 📞 Suporte

Para dúvidas ou suporte, entre em contato com a equipe de desenvolvimento.
