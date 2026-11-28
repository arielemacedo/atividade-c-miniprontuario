/**
 * Conexao unica com o banco SQLite.
 *
 * Por que `better-sqlite3` e nao um ORM?
 * Porque nesta semana o objetivo e voce ENXERGAR o SQL que executa.
 * A biblioteca e sincrona: `db.prepare(...).all()` devolve o resultado
 * direto, sem callback e sem Promise. Isso simplifica muito o codigo agora.
 */
import Database from "better-sqlite3";
import { join } from "node:path";

export const DATABASE_FILE = join(process.cwd(), "database", "prontuario.db");

export const db = new Database(DATABASE_FILE);

// SQLite nao aplica chave estrangeira por padrao. Isso liga a verificacao.
db.pragma("foreign_keys = ON");

// Adiciona a coluna ao banco da atividade A sem apagar os pacientes existentes.
const columns = db.prepare("PRAGMA table_info(patients)").all() as { name: string }[];
if (columns.length > 0 && !columns.some(column => column.name === "photo_path")) {
  db.exec("ALTER TABLE patients ADD COLUMN photo_path TEXT");
}
