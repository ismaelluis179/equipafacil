-- =====================================================
-- EquipaFácil - criação do banco de dados (DDL)
-- =====================================================
DROP DATABASE IF EXISTS equipafacil;
CREATE DATABASE equipafacil CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE equipafacil;

-- Tabela categorias
CREATE TABLE categorias (
    id        INT          NOT NULL AUTO_INCREMENT,
    nome      VARCHAR(50)  NOT NULL,
    descricao VARCHAR(150) NULL,
    PRIMARY KEY (id)
) ENGINE = InnoDB;

-- Tabela usuarios
CREATE TABLE usuarios (
    id         INT          NOT NULL AUTO_INCREMENT,
    nome       VARCHAR(80)  NOT NULL,
    email      VARCHAR(100) NOT NULL,
    setor      VARCHAR(50)  NOT NULL,
    perfil     ENUM('administrador','funcionario') NOT NULL,
    senha_hash VARCHAR(255) NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_usuarios_email (email)
) ENGINE = InnoDB;

-- Tabela equipamentos
CREATE TABLE equipamentos (
    id           INT         NOT NULL AUTO_INCREMENT,
    nome         VARCHAR(80) NOT NULL,
    patrimonio   VARCHAR(20) NOT NULL,
    categoria_id INT         NOT NULL,
    status       ENUM('disponivel','emprestado') NOT NULL DEFAULT 'disponivel',
    PRIMARY KEY (id),
    UNIQUE KEY uq_equipamentos_patrimonio (patrimonio),
    INDEX fk_equipamentos_categorias_idx (categoria_id ASC),
    CONSTRAINT fk_equipamentos_categorias
        FOREIGN KEY (categoria_id)
        REFERENCES categorias (id)
        ON DELETE NO ACTION
        ON UPDATE NO ACTION
) ENGINE = InnoDB;

-- Tabela emprestimos
CREATE TABLE emprestimos (
    id             INT  NOT NULL AUTO_INCREMENT,
    usuario_id     INT  NOT NULL,
    equipamento_id INT  NOT NULL,
    data_retirada  DATE NOT NULL,
    data_prevista  DATE NOT NULL,
    PRIMARY KEY (id),
    INDEX fk_emprestimos_usuarios_idx (usuario_id ASC),
    INDEX fk_emprestimos_equipamentos_idx (equipamento_id ASC),
    CONSTRAINT fk_emprestimos_usuarios
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios (id)
        ON DELETE NO ACTION
        ON UPDATE NO ACTION,
    CONSTRAINT fk_emprestimos_equipamentos
        FOREIGN KEY (equipamento_id)
        REFERENCES equipamentos (id)
        ON DELETE NO ACTION
        ON UPDATE NO ACTION,
    CONSTRAINT ck_emprestimos_datas
        CHECK (data_prevista >= data_retirada)
) ENGINE = InnoDB;

-- Tabela devolucoes
CREATE TABLE devolucoes (
    id             INT          NOT NULL AUTO_INCREMENT,
    emprestimo_id  INT          NOT NULL,
    data_devolucao DATE         NOT NULL,
    observacoes    VARCHAR(200) NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_devolucoes_emprestimo (emprestimo_id),
    CONSTRAINT fk_devolucoes_emprestimos
        FOREIGN KEY (emprestimo_id)
        REFERENCES emprestimos (id)
        ON DELETE NO ACTION
        ON UPDATE NO ACTION
) ENGINE = InnoDB;
