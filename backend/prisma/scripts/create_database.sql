-- ============================================
-- Script SQL de Creación de Base de Datos
-- Sistema de Facturación
-- ============================================
-- Este script es solo de referencia.
-- Las migraciones de Prisma manejan la creación real de las tablas.
-- ============================================

-- Crear base de datos (ejecutar como superusuario)
-- CREATE DATABASE sistema_facturacion;
-- \c sistema_facturacion;

-- ============================================
-- EXTENSIONES
-- ============================================

-- Habilitar UUID (si se usa)
-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TABLAS DE USUARIOS Y ROLES
-- ============================================

-- Tabla: roles
CREATE TABLE IF NOT EXISTS roles (
    id VARCHAR(25) PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_roles_name ON roles(name);

-- Tabla: users
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(25) PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role_id VARCHAR(25) NOT NULL REFERENCES roles(id),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role_id ON users(role_id);
CREATE INDEX idx_users_is_active ON users(is_active);

-- Tabla: refresh_tokens
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id VARCHAR(25) PRIMARY KEY,
    token VARCHAR(255) UNIQUE NOT NULL,
    user_id VARCHAR(25) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_token ON refresh_tokens(token);

-- ============================================
-- TABLAS DE AUDITORÍA
-- ============================================

-- Tabla: audit_logs
CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(25) PRIMARY KEY,
    user_id VARCHAR(25) REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    entity VARCHAR(100),
    entity_id VARCHAR(100),
    metadata JSONB,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
CREATE INDEX idx_audit_logs_user_created ON audit_logs(user_id, created_at);

-- ============================================
-- TABLAS DE CLIENTES
-- ============================================

-- Enum: document_type
CREATE TYPE document_type AS ENUM ('RNC', 'CEDULA', 'PASSPORT', 'TAX_ID', 'OTHER');

-- Tabla: clients
CREATE TABLE IF NOT EXISTS clients (
    id VARCHAR(25) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    document_type document_type DEFAULT 'RNC',
    document VARCHAR(50),
    country VARCHAR(3) DEFAULT 'DO',
    email VARCHAR(255),
    phone VARCHAR(20),
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    postal_code VARCHAR(20),
    is_active BOOLEAN DEFAULT true,
    created_by_id VARCHAR(25) NOT NULL REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(document_type, document)
);

CREATE INDEX idx_clients_document ON clients(document_type, document);
CREATE INDEX idx_clients_country ON clients(country);
CREATE INDEX idx_clients_email ON clients(email);
CREATE INDEX idx_clients_is_active ON clients(is_active);
CREATE INDEX idx_clients_created_by_id ON clients(created_by_id);

-- ============================================
-- TABLAS DE PRODUCTOS
-- ============================================

-- Tabla: categories
CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(25) PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_categories_name ON categories(name);

-- Tabla: products
CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(25) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    sku VARCHAR(50) UNIQUE,
    price DECIMAL(10, 2) NOT NULL,
    cost DECIMAL(10, 2),
    stock DECIMAL(10, 2) DEFAULT 0,
    category_id VARCHAR(25) REFERENCES categories(id) ON DELETE SET NULL,
    tax_rate DECIMAL(5, 4) DEFAULT 0.18,
    unit VARCHAR(20) DEFAULT 'UNIT',
    is_active BOOLEAN DEFAULT true,
    created_by_id VARCHAR(25) NOT NULL REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_is_active ON products(is_active);
CREATE INDEX idx_products_created_by_id ON products(created_by_id);

-- ============================================
-- TABLAS DE FACTURAS - REPÚBLICA DOMINICANA
-- ============================================

-- Enum: ncf_type
CREATE TYPE ncf_type AS ENUM ('A01', 'A02', 'A03', 'A04', 'B01', 'B02', 'B14', 'B15', 'E01', 'E02');

-- Enum: invoice_status
CREATE TYPE invoice_status AS ENUM ('DRAFT', 'ISSUED', 'SENT', 'PAID', 'OVERDUE', 'CANCELLED');

-- Tabla: invoices_rd
CREATE TABLE IF NOT EXISTS invoices_rd (
    id VARCHAR(25) PRIMARY KEY,
    client_id VARCHAR(25) NOT NULL REFERENCES clients(id),
    user_id VARCHAR(25) NOT NULL REFERENCES users(id),
    ncf VARCHAR(19) UNIQUE NOT NULL,
    ncf_type ncf_type NOT NULL,
    issue_date TIMESTAMP DEFAULT NOW(),
    due_date TIMESTAMP,
    subtotal DECIMAL(10, 2) NOT NULL,
    itbis DECIMAL(10, 2) DEFAULT 0,
    discount DECIMAL(10, 2) DEFAULT 0,
    total DECIMAL(10, 2) NOT NULL,
    status invoice_status DEFAULT 'DRAFT',
    notes TEXT,
    terms TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_invoices_rd_client_id ON invoices_rd(client_id);
CREATE INDEX idx_invoices_rd_user_id ON invoices_rd(user_id);
CREATE INDEX idx_invoices_rd_ncf ON invoices_rd(ncf);
CREATE INDEX idx_invoices_rd_ncf_type ON invoices_rd(ncf_type);
CREATE INDEX idx_invoices_rd_issue_date ON invoices_rd(issue_date);
CREATE INDEX idx_invoices_rd_status ON invoices_rd(status);
CREATE INDEX idx_invoices_rd_client_status ON invoices_rd(client_id, status);
CREATE INDEX idx_invoices_rd_user_issue ON invoices_rd(user_id, issue_date);

-- ============================================
-- TABLAS DE FACTURAS - INTERNACIONAL
-- ============================================

-- Tabla: invoices_intl
CREATE TABLE IF NOT EXISTS invoices_intl (
    id VARCHAR(25) PRIMARY KEY,
    client_id VARCHAR(25) NOT NULL REFERENCES clients(id),
    user_id VARCHAR(25) NOT NULL REFERENCES users(id),
    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    exchange_rate DECIMAL(10, 4) DEFAULT 1,
    issue_date TIMESTAMP DEFAULT NOW(),
    due_date TIMESTAMP,
    subtotal DECIMAL(10, 2) NOT NULL,
    tax_amount DECIMAL(10, 2) DEFAULT 0,
    discount DECIMAL(10, 2) DEFAULT 0,
    total DECIMAL(10, 2) NOT NULL,
    status invoice_status DEFAULT 'DRAFT',
    notes TEXT,
    terms TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_invoices_intl_client_id ON invoices_intl(client_id);
CREATE INDEX idx_invoices_intl_user_id ON invoices_intl(user_id);
CREATE INDEX idx_invoices_intl_invoice_number ON invoices_intl(invoice_number);
CREATE INDEX idx_invoices_intl_currency ON invoices_intl(currency);
CREATE INDEX idx_invoices_intl_issue_date ON invoices_intl(issue_date);
CREATE INDEX idx_invoices_intl_status ON invoices_intl(status);
CREATE INDEX idx_invoices_intl_client_status ON invoices_intl(client_id, status);
CREATE INDEX idx_invoices_intl_user_issue ON invoices_intl(user_id, issue_date);

-- ============================================
-- TABLAS DE DETALLE DE FACTURA
-- ============================================

-- Tabla: invoice_items
CREATE TABLE IF NOT EXISTS invoice_items (
    id VARCHAR(25) PRIMARY KEY,
    invoice_rd_id VARCHAR(25) REFERENCES invoices_rd(id) ON DELETE CASCADE,
    invoice_intl_id VARCHAR(25) REFERENCES invoices_intl(id) ON DELETE CASCADE,
    product_id VARCHAR(25) REFERENCES products(id) ON DELETE SET NULL,
    description VARCHAR(255) NOT NULL,
    quantity DECIMAL(10, 2) NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    tax_rate DECIMAL(5, 4) DEFAULT 0.18,
    tax_amount DECIMAL(10, 2) DEFAULT 0,
    discount DECIMAL(10, 2) DEFAULT 0,
    total_amount DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    CHECK ((invoice_rd_id IS NOT NULL AND invoice_intl_id IS NULL) OR 
           (invoice_rd_id IS NULL AND invoice_intl_id IS NOT NULL))
);

CREATE INDEX idx_invoice_items_invoice_rd_id ON invoice_items(invoice_rd_id);
CREATE INDEX idx_invoice_items_invoice_intl_id ON invoice_items(invoice_intl_id);
CREATE INDEX idx_invoice_items_product_id ON invoice_items(product_id);

-- ============================================
-- TABLAS DE PAGOS
-- ============================================

-- Enum: payment_method
CREATE TYPE payment_method AS ENUM (
    'CASH', 
    'CHECK', 
    'BANK_TRANSFER', 
    'CREDIT_CARD', 
    'DEBIT_CARD', 
    'PAYPAL', 
    'WIRE_TRANSFER', 
    'OTHER'
);

-- Tabla: payments
CREATE TABLE IF NOT EXISTS payments (
    id VARCHAR(25) PRIMARY KEY,
    invoice_rd_id VARCHAR(25) REFERENCES invoices_rd(id) ON DELETE SET NULL,
    invoice_intl_id VARCHAR(25) REFERENCES invoices_intl(id) ON DELETE SET NULL,
    client_id VARCHAR(25) NOT NULL REFERENCES clients(id),
    amount DECIMAL(10, 2) NOT NULL,
    payment_method payment_method NOT NULL,
    payment_date TIMESTAMP DEFAULT NOW(),
    reference VARCHAR(100),
    notes TEXT,
    created_by_id VARCHAR(25) NOT NULL REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    CHECK ((invoice_rd_id IS NOT NULL AND invoice_intl_id IS NULL) OR 
           (invoice_rd_id IS NULL AND invoice_intl_id IS NOT NULL))
);

CREATE INDEX idx_payments_invoice_rd_id ON payments(invoice_rd_id);
CREATE INDEX idx_payments_invoice_intl_id ON payments(invoice_intl_id);
CREATE INDEX idx_payments_client_id ON payments(client_id);
CREATE INDEX idx_payments_payment_date ON payments(payment_date);
CREATE INDEX idx_payments_payment_method ON payments(payment_method);
CREATE INDEX idx_payments_created_by_id ON payments(created_by_id);

-- ============================================
-- TABLAS DE CONFIGURACIÓN
-- ============================================

-- Tabla: config_ncf
CREATE TABLE IF NOT EXISTS config_ncf (
    id VARCHAR(25) PRIMARY KEY,
    ncf_type ncf_type UNIQUE NOT NULL,
    current_sequence INTEGER DEFAULT 1,
    initial_sequence INTEGER DEFAULT 1,
    final_sequence INTEGER DEFAULT 99999999,
    valid_from TIMESTAMP DEFAULT NOW(),
    valid_to TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_config_ncf_ncf_type ON config_ncf(ncf_type);
CREATE INDEX idx_config_ncf_is_active ON config_ncf(is_active);

-- ============================================
-- TRIGGERS PARA UPDATED_AT
-- ============================================

-- Función para actualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Aplicar trigger a todas las tablas con updated_at
CREATE TRIGGER update_roles_updated_at BEFORE UPDATE ON roles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON clients
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_invoices_rd_updated_at BEFORE UPDATE ON invoices_rd
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_invoices_intl_updated_at BEFORE UPDATE ON invoices_intl
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_invoice_items_updated_at BEFORE UPDATE ON invoice_items
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON payments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_config_ncf_updated_at BEFORE UPDATE ON config_ncf
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- COMENTARIOS EN TABLAS
-- ============================================

COMMENT ON TABLE roles IS 'Roles del sistema (admin, empleado, contador, cliente)';
COMMENT ON TABLE users IS 'Usuarios del sistema';
COMMENT ON TABLE refresh_tokens IS 'Tokens de refresh para autenticación';
COMMENT ON TABLE audit_logs IS 'Logs de auditoría del sistema';
COMMENT ON TABLE clients IS 'Clientes del sistema';
COMMENT ON TABLE categories IS 'Categorías de productos';
COMMENT ON TABLE products IS 'Productos y servicios';
COMMENT ON TABLE invoices_rd IS 'Facturas de República Dominicana con NCF';
COMMENT ON TABLE invoices_intl IS 'Facturas internacionales';
COMMENT ON TABLE invoice_items IS 'Items de factura (detalle)';
COMMENT ON TABLE payments IS 'Pagos de facturas';
COMMENT ON TABLE config_ncf IS 'Configuración de NCF para República Dominicana';

-- ============================================
-- FIN DEL SCRIPT
-- ============================================

