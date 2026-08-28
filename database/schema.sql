-- =============================================
-- BANCO DE DADOS: SISTEMA DE GESTAO E RASTREAMENTO DE CARGAS
-- Compativel com MySQL / MariaDB (fork) / Percona
-- =============================================

CREATE DATABASE IF NOT EXISTS rastreamento_cargas
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE rastreamento_cargas;

-- =============================================
-- 1. CLIENTES (Empresas que contrataram o servico)
-- =============================================
CREATE TABLE clientes (
    id_cliente INT PRIMARY KEY AUTO_INCREMENT,
    razao_social VARCHAR(150) NOT NULL,
    nome_fantasia VARCHAR(100),
    cnpj VARCHAR(20) UNIQUE NOT NULL,
    ie VARCHAR(20),
    endereco VARCHAR(200) NOT NULL,
    bairro VARCHAR(80),
    cidade VARCHAR(80) NOT NULL,
    estado CHAR(2) NOT NULL,
    cep VARCHAR(10),
    telefone VARCHAR(20),
    email VARCHAR(100),
    contato VARCHAR(80),
    ativo BOOLEAN DEFAULT TRUE,
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- 2. MOTORISTAS + DOCUMENTOS
-- =============================================
CREATE TABLE motoristas (
    id_motorista INT PRIMARY KEY AUTO_INCREMENT,
    nome_completo VARCHAR(120) NOT NULL,
    cpf VARCHAR(15) UNIQUE NOT NULL,
    rg VARCHAR(15),
    cnh VARCHAR(20) NOT NULL,
    categoria_cnh CHAR(2) NOT NULL,
    validade_cnh DATE NOT NULL,
    certificado_antt VARCHAR(30),
    telefone VARCHAR(20) NOT NULL,
    endereco VARCHAR(200),
    cidade VARCHAR(80),
    estado CHAR(2),
    cep VARCHAR(10),
    status ENUM('DISPONIVEL', 'EM_VIAGEM', 'FERIAS', 'AFASTADO') DEFAULT 'DISPONIVEL',
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- 3. VEICULOS (Caminhoes, Vans, etc)
-- =============================================
CREATE TABLE veiculos (
    id_veiculo INT PRIMARY KEY AUTO_INCREMENT,
    placa VARCHAR(10) UNIQUE NOT NULL,
    tipo ENUM('CAMINHAO', 'VAN', 'UTILITARIO', 'CAMINHONETE') NOT NULL,
    marca VARCHAR(50) NOT NULL,
    modelo VARCHAR(50) NOT NULL,
    ano_fabricacao INT,
    renavam VARCHAR(20),
    tara_kg DECIMAL(10,2),
    capacidade_carga_kg DECIMAL(10,2) NOT NULL,
    comprimento_m DECIMAL(6,2),
    altura_m DECIMAL(6,2),
    largura_m DECIMAL(6,2),
    status ENUM('DISPONIVEL', 'EM_VIAGEM', 'MANUTENCAO', 'INATIVO') DEFAULT 'DISPONIVEL',
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- 4. ROTAS (Origem, Destino e Paradas)
-- =============================================
CREATE TABLE rotas (
    id_rota INT PRIMARY KEY AUTO_INCREMENT,
    origem_endereco VARCHAR(200) NOT NULL,
    origem_bairro VARCHAR(80),
    origem_cidade VARCHAR(80) NOT NULL,
    origem_estado CHAR(2) NOT NULL,
    origem_cep VARCHAR(10),
    destino_endereco VARCHAR(200) NOT NULL,
    destino_bairro VARCHAR(80),
    destino_cidade VARCHAR(80) NOT NULL,
    destino_estado CHAR(2) NOT NULL,
    destino_cep VARCHAR(10),
    distancia_km DECIMAL(10,2),
    previsao_horas DECIMAL(5,2),
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- 5. PARADAS DA ROTA (paradas intermediarias)
-- =============================================
CREATE TABLE rota_paradas (
    id_parada INT PRIMARY KEY AUTO_INCREMENT,
    id_rota INT NOT NULL,
    ordem INT NOT NULL,
    endereco VARCHAR(200) NOT NULL,
    bairro VARCHAR(80),
    cidade VARCHAR(80) NOT NULL,
    estado CHAR(2) NOT NULL,
    cep VARCHAR(10),
    observacao TEXT,
    FOREIGN KEY (id_rota) REFERENCES rotas(id_rota) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- 6. CARGAS (Principal)
-- =============================================
CREATE TABLE cargas (
    id_carga INT PRIMARY KEY AUTO_INCREMENT,
    id_cliente INT NOT NULL,
    id_rota INT NOT NULL,
    id_motorista INT NULL,
    id_veiculo INT NULL,
    descricao VARCHAR(200) NOT NULL,
    peso_kg DECIMAL(10,2) NOT NULL,
    quantidade_volume INT NOT NULL,
    comprimento_cm DECIMAL(8,2),
    altura_cm DECIMAL(8,2),
    largura_cm DECIMAL(8,2),
    valor_nota_fiscal DECIMAL(12,2),
    numero_nota_fiscal VARCHAR(30),
    data_coleta_solicitada DATE NOT NULL,
    horario_coleta_solicitada TIME NOT NULL,
    endereco_coleta VARCHAR(200) NOT NULL,
    data_entrega_prevista DATE NOT NULL,
    horario_entrega_prevista TIME,
    status ENUM('SOLICITADO', 'COLETADO', 'EM_TRANSPORTE', 'ENTREGUE', 'CANCELADO', 'ATRASADO') DEFAULT 'SOLICITADO',
    data_coleta_real DATETIME NULL,
    data_entrega_real DATETIME NULL,
    observacoes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente),
    FOREIGN KEY (id_rota) REFERENCES rotas(id_rota),
    FOREIGN KEY (id_motorista) REFERENCES motoristas(id_motorista),
    FOREIGN KEY (id_veiculo) REFERENCES veiculos(id_veiculo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- 7. RASTREAMENTO / ACOMPANHAMENTO DA CARGA
-- =============================================
CREATE TABLE rastreamento (
    id_rastreamento INT PRIMARY KEY AUTO_INCREMENT,
    id_carga INT NOT NULL,
    status ENUM('SOLICITADO', 'COLETADO', 'EM_TRANSPORTE', 'ENTREGUE', 'CANCELADO', 'ATRASADO') NOT NULL,
    localizacao VARCHAR(200),
    latitude DECIMAL(10,8) NULL,
    longitude DECIMAL(11,8) NULL,
    data_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
    observacao TEXT,
    FOREIGN KEY (id_carga) REFERENCES cargas(id_carga) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- 8. COMPROVANTE DE ENTREGA
-- =============================================
CREATE TABLE comprovante_entrega (
    id_comprovante INT PRIMARY KEY AUTO_INCREMENT,
    id_carga INT UNIQUE NOT NULL,
    nome_recebedor VARCHAR(120) NOT NULL,
    documento_recebedor VARCHAR(20),
    assinatura TEXT,
    foto_comprovante VARCHAR(255),
    data_hora_entrega DATETIME NOT NULL,
    observacao TEXT,
    FOREIGN KEY (id_carga) REFERENCES cargas(id_carga) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- 9. AGENDA (Coletas e Entregas organizadas)
-- =============================================
CREATE TABLE agenda (
    id_agenda INT PRIMARY KEY AUTO_INCREMENT,
    data DATE NOT NULL,
    id_carga INT NOT NULL,
    tipo ENUM('COLETA', 'ENTREGA', 'TRAJETO') NOT NULL,
    horario_previsto TIME NOT NULL,
    horario_real TIME NULL,
    id_motorista INT NULL,
    id_veiculo INT NULL,
    concluido BOOLEAN DEFAULT FALSE,
    observacao TEXT,
    FOREIGN KEY (id_carga) REFERENCES cargas(id_carga) ON DELETE CASCADE,
    FOREIGN KEY (id_motorista) REFERENCES motoristas(id_motorista),
    FOREIGN KEY (id_veiculo) REFERENCES veiculos(id_veiculo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- 10. VIEWS PARA O DASHBOARD
-- =============================================

CREATE OR REPLACE VIEW vw_cargas_em_transporte AS
SELECT
    c.id_carga,
    cl.razao_social AS cliente,
    c.descricao,
    c.peso_kg,
    r.origem_cidade,
    r.destino_cidade,
    m.nome_completo AS motorista,
    v.placa AS veiculo,
    c.data_entrega_prevista,
    DATEDIFF(CURDATE(), c.data_entrega_prevista) AS dias_atraso
FROM cargas c
JOIN clientes cl ON c.id_cliente = cl.id_cliente
JOIN rotas r ON c.id_rota = r.id_rota
LEFT JOIN motoristas m ON c.id_motorista = m.id_motorista
LEFT JOIN veiculos v ON c.id_veiculo = v.id_veiculo
WHERE c.status = 'EM_TRANSPORTE';

CREATE OR REPLACE VIEW vw_cargas_realizadas AS
SELECT
    YEAR(c.data_entrega_real) AS ano,
    MONTH(c.data_entrega_real) AS mes,
    COUNT(*) AS total_cargas,
    SUM(c.peso_kg) AS peso_total_kg,
    COUNT(DISTINCT c.id_cliente) AS clientes_atendidos
FROM cargas c
WHERE c.status = 'ENTREGUE'
GROUP BY YEAR(c.data_entrega_real), MONTH(c.data_entrega_real)
ORDER BY ano DESC, mes DESC;

CREATE OR REPLACE VIEW vw_atrasos AS
SELECT
    c.id_carga,
    cl.razao_social AS cliente,
    r.origem_cidade,
    r.destino_cidade,
    c.data_entrega_prevista,
    CURDATE() AS data_atual,
    DATEDIFF(CURDATE(), c.data_entrega_prevista) AS dias_atraso,
    m.nome_completo AS motorista
FROM cargas c
JOIN clientes cl ON c.id_cliente = cl.id_cliente
JOIN rotas r ON c.id_rota = r.id_rota
LEFT JOIN motoristas m ON c.id_motorista = m.id_motorista
WHERE c.status IN ('SOLICITADO', 'COLETADO', 'EM_TRANSPORTE')
    AND c.data_entrega_prevista < CURDATE();

CREATE OR REPLACE VIEW vw_dashboard_resumo AS
SELECT
    (SELECT COUNT(*) FROM cargas WHERE status = 'SOLICITADO') AS solicitadas,
    (SELECT COUNT(*) FROM cargas WHERE status = 'COLETADO') AS coletadas,
    (SELECT COUNT(*) FROM cargas WHERE status = 'EM_TRANSPORTE') AS em_transporte,
    (SELECT COUNT(*) FROM cargas WHERE status = 'ENTREGUE') AS entregues,
    (SELECT COUNT(*) FROM cargas WHERE status = 'ATRASADO' OR (data_entrega_prevista < CURDATE() AND status NOT IN ('ENTREGUE','CANCELADO'))) AS atrasadas,
    (SELECT COUNT(*) FROM cargas WHERE status = 'CANCELADO') AS canceladas,
    (SELECT COUNT(*) FROM motoristas WHERE status = 'DISPONIVEL') AS motoristas_disponiveis,
    (SELECT COUNT(*) FROM veiculos WHERE status = 'DISPONIVEL') AS veiculos_disponiveis;
