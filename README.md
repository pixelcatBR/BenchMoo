
# BenchMoo

![BenchMoo](BenchMoo_logo.svg)

**Um benchmark diferente de todos os outros: em vez de objetos de teste, temos vacas.**

O BenchMoo é um projeto de benchmark que utiliza a multiplicação de vacas para testar o desempenho de dispositivos. A ideia é simples: deixar as vacas se multiplicarem enquanto o programa acompanha o comportamento do sistema.

🌐 [Testar online](https://pixelcatbr.github.io/BenchMoo/) · 🏆 [Acessar o MooScore](https://pixelcatbr.github.io/MooScore/)

---

## 🐄 Sobre o projeto

Você já imaginou fazer um benchmark com vacas?

Provavelmente não. Por isso, eu criei o BenchMoo!

O projeto nasceu como uma maneira diferente e divertida de testar o desempenho de computadores e outros dispositivos. Em vez de utilizar testes tradicionais, o BenchMoo utiliza uma quantidade crescente de vacas para gerar carga e observar como o dispositivo se comporta.

O objetivo é transformar esse teste em uma experiência simples, acessível e, claro, um pouco absurda.

## ⚙️ Como funciona

O funcionamento do BenchMoo é baseado em três etapas:

![Ilustração do funcionamento do BenchMoo](readme-media/funcionamento.svg)

1. **Multiplicação:** o programa começa com uma vaca e vai aumentando a quantidade durante o teste.
2. **Monitoramento:** enquanto as vacas se multiplicam, o BenchMoo acompanha o uso dos recursos do dispositivo.
3. **Resultado:** ao terminar o teste, os resultados podem ser salvos em um arquivo JSON.

O teste também possui limites para evitar que a quantidade de vacas ou o uso dos recursos ultrapasse os limites definidos pelo programa.

## 🚀 Como testar

A maneira mais simples de utilizar o BenchMoo é pela versão Web. Ela funciona diretamente no navegador, sem precisar instalar o programa.

1. Acesse o site: [BenchMoo Web](https://pixelcatbr.github.io/BenchMoo/).
2. Clique no botão de teste.
3. Aguarde o benchmark terminar.
4. Baixe o arquivo JSON com os resultados.
5. Se quiser, envie o resultado para o ranking do MooScore.

O envio para o ranking é opcional. Você pode executar o teste sem publicar seus resultados.

## 🏆 MooScore

O **MooScore** é o sistema de pontuação e ranking do BenchMoo.

Com ele, é possível enviar os resultados obtidos no benchmark e acompanhar as pontuações publicadas no ranking.

![Ilustração do MooScore](readme-media/mooscore.svg)

Acesse: [pixelcatbr.github.io/MooScore](https://pixelcatbr.github.io/MooScore/)

## ✨ Funcionalidades

O BenchMoo possui diferentes recursos para acompanhar o teste e gerar os resultados.

### 🐄 Contador de vacas

Acompanha a quantidade de vacas presentes durante o benchmark.

### 📊 Cálculo de média

O programa calcula a média de desempenho obtida durante o teste, ajudando a compor o resultado final.

### 🖥️ Monitoramento do sistema

O BenchMoo acompanha o uso dos recursos do dispositivo durante a execução do benchmark.

### 🛑 Limite de segurança

O teste possui limites de quantidade de vacas e de utilização dos recursos. Quando um desses limites é atingido, o benchmark é encerrado.

### 🏆 Integração com o MooScore

Os resultados podem ser enviados para o sistema de ranking do projeto por meio de um arquivo JSON.

## 💻 Compatibilidade e monitoramento

O monitoramento de GPU está disponível para placas NVIDIA que possuem o utilitário `nvidia-smi`.

Em placas de outras marcas, o BenchMoo continua funcionando normalmente. Apenas o monitoramento de GPU não estará disponível; o programa ainda acompanha CPU e RAM.

| Recurso | Disponibilidade |
|---|---|
| Teste de desempenho | Sim |
| Monitoramento de CPU | Sim |
| Monitoramento de RAM | Sim |
| Monitoramento de GPU | NVIDIA com `nvidia-smi` |

## 🖥️ Versão Desktop

Além da versão Web, o BenchMoo também possui uma versão Desktop feita em Python.

![Ilustração da versão Desktop](readme-media/desktop.svg)

A versão Desktop é mais técnica e exige a instalação de dependências para funcionar. Por esse motivo, o projeto está migrando seu foco para a versão Web, que é mais simples de utilizar e compatível com uma variedade maior de dispositivos.

A versão Desktop continua fazendo parte do projeto.

### Instalação no Linux

1. Baixe ou clone o código-fonte do projeto.
2. Instale as dependências:

```bash
pip install PyQt5 psutil
```

3. Execute o programa:

```bash
python3 main.py
```

### Instalação no Windows

1. Baixe o código-fonte em formato ZIP.
2. Extraia o conteúdo do arquivo.
3. Execute o arquivo `run.bat`.

## 📜 Licença

O BenchMoo é distribuído sob a licença **MIT**.

Consulte o arquivo [LICENSE](LICENSE) para conferir os termos completos.

---

**BenchMoo — benchmark com vacas. Porque por que não?**

🌐 [Versão Web](https://pixelcatbr.github.io/BenchMoo/) · 🏆 [MooScore](https://pixelcatbr.github.io/MooScore/)
