#!/bin/bash

echo "🚀 Configurando UNE IA Interview Transcription..."

# Verificar se o Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não encontrado. Por favor, instale o Node.js 18+ primeiro."
    exit 1
fi

# Verificar versão do Node.js
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js versão 18+ é necessária. Versão atual: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) encontrado"

# Instalar dependências
echo "📦 Instalando dependências..."
npm install --legacy-peer-deps

# Verificar se o arquivo .env existe
if [ ! -f .env ]; then
    echo "📝 Criando arquivo .env..."
    cp env.example .env
    echo "⚠️  Por favor, configure as variáveis de ambiente no arquivo .env"
else
    echo "✅ Arquivo .env já existe"
fi

# Verificar se o Redis está rodando
if ! command -v redis-cli &> /dev/null; then
    echo "⚠️  Redis não encontrado. Por favor, instale e inicie o Redis"
else
    if ! redis-cli ping &> /dev/null; then
        echo "⚠️  Redis não está rodando. Por favor, inicie o Redis"
    else
        echo "✅ Redis está rodando"
    fi
fi

echo ""
echo "🎉 Setup concluído!"
echo ""
echo "📋 Próximos passos:"
echo "1. Configure as variáveis de ambiente no arquivo .env"
echo "2. Configure o banco de dados Supabase"
echo "3. Inicie o Redis: redis-server"
echo "4. Execute a aplicação: npm run start:dev"
echo ""
echo "📚 Documentação da API estará disponível em: http://localhost:3001/api/docs"
