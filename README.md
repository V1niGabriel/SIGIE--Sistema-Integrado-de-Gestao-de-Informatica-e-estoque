# SIGIE — Sistema Integrado de Gestão de Informática e Estoque

O SIGIE é uma aplicação web para a gestão de lojas de informática. Ele reúne o controle de estoque, as compras de fornecedores e o atendimento comercial, do orçamento à venda. O painel apresenta indicadores da operação, e cada funcionário acessa os módulos de acordo com as permissões do seu cargo.

## Funcionalidades

| Área | O que o sistema oferece |
| --- | --- |
| Painel de gestão | Indicadores de vendas, compras e orçamentos, com destaque para itens em estoque baixo. |
| Estoque | Cadastro de produtos, consulta de saldos e registro de entradas, saídas e ajustes. |
| Compras | Registro de compras por fornecedor, com itens e acompanhamento da situação de cada compra. |
| Vendas e orçamentos | Registro de vendas e criação de orçamentos por cliente, com acompanhamento da validade. |
| Cadastros | Gestão de clientes, fornecedores, fabricantes, categorias e dados da empresa. |
| Gestão de acesso | Cadastro de funcionários e cargos, com permissões por módulo e operação. |

## Tecnologias

- **Aplicação:** Ruby 3.4.4, Ruby on Rails 8.1.3 e Puma 8.0.0.
- **Interface:** Hotwire (Turbo e Stimulus) com Importmap.
- **Dados e autenticação:** PostgreSQL 16 e Devise.
- **Desenvolvimento:** Docker Compose, com serviços separados para a aplicação e o banco. O Rails prepara o banco ao iniciar.
- **Testes:** testes automatizados do Rails para modelos e controllers.

## Créditos

Projeto desenvolvido em equipe no programa Conecta e Capacita.
