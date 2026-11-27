# 🔴⚫ Guido x Flamengo — *"Você torce, eu cuido do resto"*

Plataforma inteligente de **Match Day** para o torcedor do **Clube de Regatas do Flamengo** no Maracanã.
Para o torcedor decidir pouco, o Guido monitora **+230 sinais de contexto** e orquestra toda a experiência em 5 momentos (**01 Planejar • 02 Partir • 03 Chegar • 04 Torcer • 05 Voltar** + **Aprendizado Pós-Jogo**), gerando dados comportamentais fora da catraca e uma nova propriedade comercializável para o clube.

---

## 📱 Ambientes da Aplicação

1. **Aplicativo Exclusivo do Torcedor (`/index.html` ou `/`)**
   - Experiência Mobile-First / PWA com funcionamento offline no estádio.
   - **Poucas Perguntas, Muito Contexto:** Seleção de companhia (*Sozinho, Casal, Família, Com amigos*) e endereço de partida (com detecção via **GPS real** e cálculo de distância até o portão).
   - **Sincronização de Biometria Facial do Grupo** e **Card Vivo da Jornada** compartilhável em 1 clique no WhatsApp.
   - **Live Activity Banner:** Recebe alertas operacionais ao vivo diretamente do Command Center do Flamengo.
   - **Radar de Fila da Catraca por Horário** e **Guia Visual Offline dos Últimos 200 Metros** para todos os portões do Maracanã (*Portão E - Norte*, *Portão A - Maracanã Mais*, *Portão A - Oeste*, *Portão D - Leste*, *Portão B - Sul*).
   - **Integrações Reais:** Deep links para rotas no **Google Maps**, **Waze**, **Uber** (com ponto de desembarque estratégico fora dos bloqueios da CET-Rio) e **WhatsApp**, além de clima em tempo real do Maracanã via Open-Meteo.
   - **Volta Inteligente:** Comparador de descompressão pós-jogo (*Sair no apito final* vs *Pausa Guido +35 min sem fila*) e **Bússola GPS Offline** para o ponto de encontro.

2. **Painel Exclusivo de Administração & Command Center Flamengo (`/admin.html` ou `/admin`)**
   - Monitoramento em tempo real dos 4 KPIs do Piloto: **01 Ativação**, **02 Engajamento**, **03 Relevância (★)** e **04 Reutilização (%)**.
   - **Push Operacional Ao Vivo:** Disparo instantâneo de alertas para a tela dos torcedores.
   - **Simulador de Receita e Escala das 4 Ondas:** Projeção financeira interativa escalando da **Onda 01 (Maracanã Mais - 2.000)** até a **Onda 04 (Estádio Completo - 65.000)** por Matchday, Pacote de Jogos e Temporada.

---

## 🚀 Como Executar Localmente

```bash
node server.js
```
- **App do Torcedor:** `http://localhost:3000`
- **Painel Admin Flamengo:** `http://localhost:3000/admin.html`

---

## ☁️ Deploy em Produção na Amazon AWS

O repositório já inclui todos os artefatos para deploy imediato na AWS:
- **`apprunner.yaml` / `Dockerfile`:** Deploy automático com 1 clique no **AWS App Runner** ou **AWS ECS** conectado diretamente a este repositório GitHub (suporta tanto o front-end PWA quanto a API Node.js em tempo real).
- **`deploy-aws.ps1`:** Script automatizado via AWS CLI para provisionar e publicar na AWS.
