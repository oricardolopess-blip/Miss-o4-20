
================================================================================
                    MISSÃO 4:20 - GAME DESIGN DOCUMENT (GDD)
================================================================================

1. VISÃO GERAL
--------------------------------------------------------------------------------
Título: Missão 4:20
Gênero: Plataforma 2D / Ação / Aventura
Público: Jovens e adultos que curtem games, música, cultura alternativa
Plataforma: Navegador (HTML5)
Tecnologia: HTML5 + CSS3 + JavaScript + Phaser 3.70
Resolução Base: 1280x720 (escalável)
FPS Alvo: 60

Identidade: Jogo de plataforma colorido, fluido e irreverente sobre amizade,
liberdade e cultura alternativa. Tom bem-humorado, anti-sistema, pró-natureza.

================================================================================
2. HISTÓRIA E NARRATIVA
================================================================================

PROTAGONISTA: ZÉ DA FOLHA (Zé)
- Cara extremamente tranquilo, skatista, amante de reggae e surf
- Visual: boné verde virado, camiseta tie-dye, bermuda cargo, tênis, mochila,
  fone de ouvido, barba rastafári
- Personalidade: Pacífico, otimista, anti-violência, resolvedor de problemas

PREMISSA:
Zé acorda atrasado para o "Festival da Lua Cheia", o maior evento alternativo
do país, que acontece uma vez por ano. Ele precisa atravessar toda a cidade
para chegar ao festival antes que os portões fechem às 4:20 da tarde.

CADA FASE representa um bairro/ambiente da cidade com obstáculos únicos.

TOM: Divertido, irreverente, cheio de referências escondidas. Nunca incentiva
consumo de drogas. Foco em aventura, música, arte, natureza e liberdade.

================================================================================
3. MECÂNICAS DE GAMEPLAY
================================================================================

CONTROLES (Desktop):
- A/D ou Setas: Movimento
- Espaço: Pulo
- Espaço (no ar): Pulo Duplo
- Shift: Dash
- S ou Seta Baixo: Agachar/Deslizar
- E ou Z: Interagir com NPCs
- P ou Esc: Pause

CONTROLES (Mobile):
- Joystick virtual esquerdo: Movimento
- Botões virtuais direita: Pulo, Dash, Interagir

MOVIMENTAÇÃO:
- Aceleração progressiva (estilo Sonic)
- Dash curto com cooldown de 0.8s
- Pulo duplo com partículas
- Wall Jump (escorregar na parede + pulo)
- Escalada em treliças/cordas
- Deslizamento em rampas
- Skate (item que aumenta velocidade em terrenos planos)

SISTEMA DE VIDA:
- 3 corações por padrão
- Dano = perde 1 coração + knockback + invencibilidade 2s
- Sem corações = Game Over
- Vidas extras colecionáveis

CHECKPOINTS:
- Bandeiras/bandeirinhas espalhadas nas fases
- Ao morrer, retorna ao último checkpoint ativado

COLECIONÁVEIS:
- Bonés (desbloqueia skins de cabeça)
- Discos de Reggae (desbloqueia faixas BGM)
- Adesivos (galeria de arte)
- Fitas Cassete (lore e diário do Zé)
- Posters (artes conceituais)
- Óculos (skins de rosto)
- Camisetas (skins de torso)
- Instrumentos (emotes e poses)
- Pulseiras (skins de braço)
- Tickets do Festival (moeda premium)

SISTEMA DE RANKING:
- Baseado em: Tempo, Colecionáveis, Vidas restantes, Missões completadas
- Rank S/A/B/C por fase
- Ranking local via localStorage

CONQUISTAS:
- 20 conquistas desbloqueáveis
- Ex: "Primeiro Passo" (complete o tutorial)
- "Colecionador" (pegue todos os itens de uma fase)
- "Veloz como o Vento" (complete em menos de X tempo)
- "Pacifista" (complete sem bater em ninguém)

================================================================================
4. FASES E LEVEL DESIGN
================================================================================

FASE 1: BAIRRO RESIDENCIAL (Tutorial)
- Objetivo: Aprender controles básicos
- Inimigos: Nenhum (apenas obstáculos)
- Mecânicas: Corrida, pulo, pulo duplo
- NPCs: 5
- Colecionáveis: 10
- Chefe: Nenhum
- Tempo Estimado: 3-5 minutos

FASE 2: PRAÇA DE SKATE
- Objetivo: Dominar dash e skate
- Inimigos: Patinadores rebeldes (empurram)
- Mecânicas: Dash, rampas, skate
- NPCs: 5
- Colecionáveis: 15
- Chefe: Nenhum
- Tempo Estimado: 5-7 minutos

FASE 3: CENTRO DA CIDADE
- Objetivo: Navegar em multidões e obstáculos urbanos
- Inimigos: Vendedores ambulantes (barreiras móveis), cachorros
- Mecânicas: Wall jump, escalada, deslizamento
- NPCs: 5
- Colecionáveis: 20
- Chefe: Nenhum
- Tempo Estimado: 6-8 minutos

FASE 4: PRAIA
- Objetivo: Alta velocidade e surf
- Inimigos: Gaivotas, caranguejos
- Mecânicas: Surf, areia movediça, ondas
- NPCs: 5
- Colecionáveis: 20
- Chefe: Nenhum
- Tempo Estimado: 5-7 minutos

FASE 5: PARQUE ECOLÓGICO
- Objetivo: Plataformas naturais e cordas
- Inimigos: Macacos travessos, enxames
- Mecânicas: Escalada em cipós, balanço, wall jump avançado
- NPCs: 5
- Colecionáveis: 20
- Chefe: Nenhum
- Tempo Estimado: 7-9 minutos

FASE 6: CAMPING DO FESTIVAL
- Objetivo: Mini-desafios e interações sociais
- Inimigos: Nenhum
- Mecânicas: Missões secundárias, quebra-cabeças simples
- NPCs: 5
- Colecionáveis: 25
- Chefe: Nenhum
- Tempo Estimado: 8-10 minutos

FASE 7: PALCO PRINCIPAL (Final)
- Objetivo: Sequência final de obstáculos
- Inimigos: Seguranças excessivamente rigorosos
- Mecânicas: Todas as mecânicas combinadas
- NPCs: Todos os NPCs anteriores (cameos)
- Colecionáveis: 10
- Chefe: "O Porteiro" (sequência de fuga)
- Tempo Estimado: 5-7 minutos

================================================================================
5. PERSONAGENS E NPCs
================================================================================

NPCs FASE 1 (Bairro):
1. ZÉ DA BIKE - Entregador de delivery, dá dicas de atalhos
2. DONA LENDA - Senhora que vive na praça, filosofa local
3. RASTA LEO - Músico de rua, dá missão de encontrar instrumento
4. BIA GRAFITE - Artista urbana, missão de fotografar tags
5. SURFISTA KARL - Amigo do Zé, empresta skate

NPCs FASE 2 (Skate):
6. DJ BAMBU - Toca música no parque, missão de ritmo
7. CAPITÃO RADICAL - Skatista veterano, desafio de manobras
8. DONA DOG - Dona de 7 cachorros, missão de reunir cães
9. MENINO BOLHA - Vendedor de adesivos, troca por colecionáveis
10. POLICIAL PAZ - Policial tranquilo, dá permissão para andar de skate

NPCs FASE 3 (Centro):
11. VENDEDOR JOÃO - Ambulante de churros, missão de entregas
12. ARTISTA MÍNIMO - Performer de rua, missão de plateia
13. GARI ESTRELA - Trabalhador que viu algo cair no bueiro
14. MOTORISTA TURBO - Taxista que precisa de ajuda
15. PROFESSORA LUZ - Professora perdida, missão de escoltar

NPCs FASE 4 (Praia):
16. SALVA-VIDAS TUBARÃO - Salva-vidas dramático, missão de resgate
17. COQUEIRO ZÉ - Cara que vive no coqueiro, dá dicas
18. PESCADOR LUA - Pescador artesanal, missão de peixes
19. YOGA MÃE TERRA - Instrutora de yoga, missão de poses
20. VENDEDOR KIBE - Vendedor de salgados, troca por tickets

NPCs FASE 5 (Parque):
21. GUARDA FLORESTAL - Protetor do parque, missão de lixo
22. BIOLOGA SEMENTE - Pesquisadora, missão de flores raras
23. INDIO SABIO - Guardião ancestral, missão de espiritualidade
24. CAMPING GALERA - Grupo de campistas, missão de lenha
25. MACACO JOÃO - Macaco inteligente, troca por bananas

NPCs FASE 6 (Camping):
26. ORGANIZADOR FEST - Produtor do festival, missão de montar palco
27. TECNICO SOM - Técnico de som desesperado, missão de cabos
28. COZINHEIRA RAIZ - Chef vegana, missão de ingredientes
29. BARTENDER ONDA - Bartender místico, missão de copos
30. PORTEIRO GUARDA - Último obstáculo antes do palco

================================================================================
6. ESTILO VISUAL E AUDIO
================================================================================

VISUAL:
- Pixel Art moderna (16x16 base, upscaled)
- Paleta vibrante: Verdes, laranjas, roxos, amarelos, azuis turquesa
- Animações fluidas (8+ frames por animação)
- Partículas abundantes (folhas, notas musicais, estrelas)
- Parallax em camadas (3-5 camadas por fase)
- Iluminação dinâmica (luzes de palco, pôr do sol, lanternas)

ÁUDIO:
- BGM por fase em estilos: Reggae, Dub, Lo-fi, Surf Rock, Funk
- SFX: Pulo (som de spring), dash (whoosh), coleta (ding suave)
- Música dinâmica: Muda intensidade conforme velocidade do jogador
- Ambiente: Sons de cidade, praia, floresta, multidão

================================================================================
7. INTERFACE E HUD
================================================================================

HUD IN-GAME:
- Canto superior esquerdo: Retrato do Zé + Corações (vida)
- Canto superior direito: Tempo + Contador de colecionáveis
- Canto inferior: Missão atual (se houver)
- Mobile: Joystick + botões de ação

MENUS:
- Título: Logo animado com partículas de fumaça colorida
- Menu Principal: Jogar, Continuar, Opções, Ranking, Sair
- Pause: Continuar, Opções, Mapa, Reiniciar Fase, Sair
- Game Over: Tentar Novamente, Voltar ao Menu
- Mapa do Mundo: Visualização das fases desbloqueadas
- Loja/Desbloqueáveis: Skins, conceitos, faixas musicais

================================================================================
8. SISTEMAS TÉCNICOS
================================================================================

SALVAMENTO (localStorage):
- Última fase desbloqueada
- Colecionáveis obtidos
- Configurações de áudio
- Ranking por fase
- Conquistas desbloqueadas
- Skins equipadas

CÂMERA:
- Suave (lerp 0.1)
- Dead zone para movimentos pequenos
- Shake ao sofrer dano
- Zoom out ao acelerar (estilo Sonic)

PARTÍCULAS:
- Poeira ao correr
- Respingos ao pular na água
- Faíscas ao dash
- Notas musicais ao coletar itens
- Folhas ao passar por arbustos

FÍSICA:
- Arcade (Phaser Arcade Physics)
- Gravidade: 1200
- Velocidade máxima: 400
- Aceleração: 1500
- Friction: 0.85

================================================================================
9. CRONOGRAMA DE ENTREGA
================================================================================

FASE 1: GDD e Estrutura (Concluído)
FASE 2: Assets Procedurais e Código Base
FASE 3: Mecânicas e Fases 1-2
FASE 4: Fases 3-4 e NPCs
FASE 5: Fases 5-6 e Sistemas
FASE 6: Fase Final, Polimento e Balanceamento
FASE 7: Testes, Otimização e Publicação

================================================================================
