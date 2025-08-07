# Instruções - Aplicativo Somador

## Sobre o Projeto

O **Somador** é um aplicativo React Native desenvolvido com Expo Router. É uma aplicação móvel que permite somar valores e gerenciar cálculos de forma intuitiva.

## Pré-requisitos

Antes de executar o aplicativo, certifique-se de ter os seguintes softwares instalados:

### Obrigatórios:
- **Node.js** (versão 18 ou superior)
- **npm** ou **yarn**
- **Expo CLI** (versão 16.13.3 ou superior)

### Para desenvolvimento mobile:
- **Expo Go** (aplicativo para iOS/Android)
- **Android Studio** (para emulador Android)
- **Xcode** (para simulador iOS - apenas no macOS)

### Para builds de produção:
- **EAS CLI** (Expo Application Services)

## Configuração do Ambiente

### 1. Instalar Node.js
Baixe e instale o Node.js a partir do site oficial: https://nodejs.org/

### 2. Instalar Expo CLI
```bash
npm install -g @expo/cli
```

### 3. Instalar EAS CLI (para builds)
```bash
npm install -g eas-cli
```

### 4. Criar conta no Expo
- Acesse: https://expo.dev/
- Crie uma conta gratuita
- Faça login via terminal: `expo login`

## Instalação do Projeto

### 1. Extrair o zip
```bash
extrai o zip
```

### 2. Instalar dependências
```bash
npm install
```

ou

```bash
yarn install
```

## Executando o Aplicativo

### Modo de Desenvolvimento

#### 1. Iniciar o servidor de desenvolvimento
```bash
npm start
```

ou

```bash
expo start
```

#### 2. Executar em diferentes plataformas

**Para Android:**
```bash
npm run android
```

**Para iOS:**
```bash
npm run ios
```

**Para Web:**
```bash
npm run web
```

### Usando o Expo Go

1. Instale o **Expo Go** no seu dispositivo móvel
2. Execute `npm start` no terminal
3. Escaneie o QR code que aparece no terminal ou no navegador
4. O aplicativo será carregado no seu dispositivo

### Usando Emuladores

#### Android (Android Studio)
1. Abra o Android Studio
2. Inicie um emulador Android
3. Execute `npm run android`

#### iOS (Xcode - apenas macOS)
1. Abra o Xcode
2. Inicie um simulador iOS
3. Execute `npm run ios`

## Estrutura do Projeto

```
somador/
├── app/                    # Páginas da aplicação (Expo Router)
│   ├── (tabs)/            # Navegação por abas
│   ├── _layout.tsx        # Layout principal
│   └── +not-found.tsx     # Página 404
├── assets/                # Recursos estáticos
│   ├── fonts/            # Fontes personalizadas
│   └── images/           # Imagens e ícones
├── components/           # Componentes reutilizáveis
│   └── ui/              # Componentes de UI
├── constants/           # Constantes da aplicação
├── hooks/              # Hooks customizados
└── scripts/           # Scripts utilitários
```

## Comandos Disponíveis

### Desenvolvimento
- `npm start` - Inicia o servidor de desenvolvimento
- `npm run android` - Executa no Android
- `npm run ios` - Executa no iOS
- `npm run web` - Executa no navegador
- `npm run lint` - Executa o linter (ESLint)

### Utilitários
- `npm run reset-project` - Reseta o projeto para o estado inicial

## Builds e Publicação

### Configuração do EAS

1. **Fazer login no EAS:**
```bash
eas login
```

2. **Configurar o projeto:**
```bash
eas build:configure
```

### Builds de Desenvolvimento

**Para Android (APK):**
```bash
eas build --platform android --profile development
```

**Para iOS:**
```bash
eas build --platform ios --profile development
```

### Builds de Preview

**Para Android:**
```bash
eas build --platform android --profile preview
```

**Para iOS:**
```bash
eas build --platform ios --profile preview
```

### Builds de Produção

**Para Android:**
```bash
eas build --platform android --profile production
```

**Para iOS:**
```bash
eas build --platform ios --profile production
```

### Publicação

**Para as lojas (após aprovação):**
```bash
eas submit --platform android
eas submit --platform ios
```

## Configurações Importantes

### Identificadores do App
- **Bundle ID (iOS):** `com.henriacle.somacaixa`
- **Package Name (Android):** `com.henriacle.somacaixa`

### Permissões
O aplicativo solicita as seguintes permissões no Android:
- `WRITE_EXTERNAL_STORAGE` - Para salvar arquivos
- `READ_EXTERNAL_STORAGE` - Para ler arquivos

## Resolução de Problemas

### Problemas Comuns

1. **Erro de "Metro bundler":**
   ```bash
   npx expo start --clear
   ```

2. **Dependências desatualizadas:**
   ```bash
   npm update
   ```

3. **Cache do Expo:**
   ```bash
   expo r -c
   ```

4. **Limpar cache do npm:**
   ```bash
   npm cache clean --force
   ```

### Logs de Debug

Para visualizar logs detalhados:
```bash
expo start --dev-client
```

## Tecnologias Utilizadas

- **React Native** - Framework principal
- **Expo** - Plataforma de desenvolvimento
- **Expo Router** - Navegação baseada em arquivos
- **React Navigation** - Navegação entre telas
- **React Native Paper** - Componentes de UI
- **TypeScript** - Tipagem estática
- **ESLint** - Linter de código

## Suporte

Para dúvidas ou problemas:
1. Consulte a [documentação oficial do Expo](https://docs.expo.dev/)
2. Verifique os [issues do GitHub](https://github.com/expo/expo/issues)
3. Acesse o [fórum da comunidade Expo](https://forums.expo.dev/)

## Contribuição

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

---

**Versão:** 1.0.0  
**Última atualização:** Julho 2025
