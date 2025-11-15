import SQLite, {SQLiteDatabase} from 'react-native-sqlite-storage';

// Enable promise mode
SQLite.enablePromise(true);

const database_name = 'KeuanganDB.db';
const database_version = '1.0';
const database_displayname = 'Keuangan Database';
const database_size = 200000;

export class DatabaseService {
  private db: SQLiteDatabase | null = null;

  async initDB(): Promise<SQLiteDatabase> {
    try {
      this.db = await SQLite.openDatabase({
        name: database_name,
        location: 'default',
      });

      await this.createTables();
      return this.db;
    } catch (error) {
      console.error('Error initializing database:', error);
      throw error;
    }
  }

  private async createTables(): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    const kasTableQuery = `
      CREATE TABLE IF NOT EXISTS kas (
        id2210010 INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id2210010 INTEGER NOT NULL,
        tanggal2210010 TEXT NOT NULL,
        uang2210010 REAL NOT NULL,
        keterangan2210010 TEXT NOT NULL,
        gambar2210010 TEXT,
        status2210010 TEXT NOT NULL CHECK(status2210010 IN ('masuk', 'keluar'))
      );
    `;

    const usersTableQuery = `
      CREATE TABLE IF NOT EXISTS users (
        id2210010 INTEGER PRIMARY KEY AUTOINCREMENT,
        username2210010 TEXT NOT NULL UNIQUE,
        email2210010 TEXT NOT NULL UNIQUE,
        password2210010 TEXT NOT NULL,
        nama2210010 TEXT NOT NULL,
        foto_profil2210010 TEXT
      );
    `;

    try {
      await this.db.executeSql(usersTableQuery);
      await this.db.executeSql(kasTableQuery);
      
      // Migration: Add user_id2210010 column if it doesn't exist
      try {
        const tableInfo = await this.db.executeSql(`PRAGMA table_info(kas);`);
        const columns = tableInfo[0].rows;
        let hasUserId = false;
        
        for (let i = 0; i < columns.length; i++) {
          const col = columns.item(i);
          if (col.name === 'user_id2210010') {
            hasUserId = true;
            break;
          }
        }
        
        if (!hasUserId) {
          await this.db.executeSql(`
            ALTER TABLE kas ADD COLUMN user_id2210010 INTEGER;
          `);
          // Delete existing records without user_id (they're not valid anymore)
          await this.db.executeSql(`
            DELETE FROM kas WHERE user_id2210010 IS NULL;
          `);
          console.log('Migration: Added user_id2210010 column and cleaned up old data');
        }
      } catch (migrationError) {
        // Table might not exist yet, which is fine
        console.log('Migration check completed');
      }

      // Migration: Add foto_profil2210010 column if it doesn't exist
      try {
        const usersTableInfo = await this.db.executeSql(`PRAGMA table_info(users);`);
        const usersColumns = usersTableInfo[0].rows;
        let hasFotoProfil = false;
        
        for (let i = 0; i < usersColumns.length; i++) {
          const col = usersColumns.item(i);
          if (col.name === 'foto_profil2210010') {
            hasFotoProfil = true;
            break;
          }
        }
        
        if (!hasFotoProfil) {
          await this.db.executeSql(`
            ALTER TABLE users ADD COLUMN foto_profil2210010 TEXT;
          `);
          console.log('Migration: Added foto_profil2210010 column');
        }
      } catch (migrationError) {
        console.log('Foto profil migration check completed');
      }
      
      console.log('Tables created successfully');
    } catch (error) {
      console.error('Error creating tables:', error);
      throw error;
    }
  }

  async getDB(): Promise<SQLiteDatabase> {
    if (!this.db) {
      return await this.initDB();
    }
    return this.db;
  }

  async addTransaction(transaction: {
    user_id2210010: number;
    tanggal2210010: string;
    uang2210010: number;
    keterangan2210010: string;
    gambar2210010: string | null;
    status2210010: 'masuk' | 'keluar';
  }): Promise<number> {
    const db = await this.getDB();
    const query = `
      INSERT INTO kas (user_id2210010, tanggal2210010, uang2210010, keterangan2210010, gambar2210010, status2210010)
      VALUES (?, ?, ?, ?, ?, ?);
    `;

    try {
      const result = await db.executeSql(query, [
        transaction.user_id2210010,
        transaction.tanggal2210010,
        transaction.uang2210010,
        transaction.keterangan2210010,
        transaction.gambar2210010 || null,
        transaction.status2210010,
      ]);

      const insertId = result[0].insertId;
      return insertId;
    } catch (error) {
      console.error('Error adding transaction:', error);
      throw error;
    }
  }

  async getAllTransactions(userId: number): Promise<any[]> {
    const db = await this.getDB();
    const query = `SELECT * FROM kas WHERE user_id2210010 = ? ORDER BY tanggal2210010 DESC, id2210010 DESC;`;

    try {
      const results = await db.executeSql(query, [userId]);
      const rows = results[0].rows;
      const transactions = [];

      for (let i = 0; i < rows.length; i++) {
        transactions.push(rows.item(i));
      }

      return transactions;
    } catch (error) {
      console.error('Error getting transactions:', error);
      throw error;
    }
  }

  async getTransactionById(id: number, userId: number): Promise<any | null> {
    const db = await this.getDB();
    const query = `SELECT * FROM kas WHERE id2210010 = ? AND user_id2210010 = ?;`;

    try {
      const results = await db.executeSql(query, [id, userId]);
      if (results[0].rows.length > 0) {
        return results[0].rows.item(0);
      }
      return null;
    } catch (error) {
      console.error('Error getting transaction:', error);
      throw error;
    }
  }

  async updateTransaction(
    id: number,
    userId: number,
    transaction: {
      tanggal2210010: string;
      uang2210010: number;
      keterangan2210010: string;
      gambar2210010: string | null;
      status2210010: 'masuk' | 'keluar';
    }
  ): Promise<void> {
    const db = await this.getDB();
    const query = `
      UPDATE kas 
      SET tanggal2210010 = ?, uang2210010 = ?, keterangan2210010 = ?, gambar2210010 = ?, status2210010 = ?
      WHERE id2210010 = ? AND user_id2210010 = ?;
    `;

    try {
      await db.executeSql(query, [
        transaction.tanggal2210010,
        transaction.uang2210010,
        transaction.keterangan2210010,
        transaction.gambar2210010 || null,
        transaction.status2210010,
        id,
        userId,
      ]);
    } catch (error) {
      console.error('Error updating transaction:', error);
      throw error;
    }
  }

  async deleteTransaction(id: number, userId: number): Promise<void> {
    const db = await this.getDB();
    const query = `DELETE FROM kas WHERE id2210010 = ? AND user_id2210010 = ?;`;

    try {
      await db.executeSql(query, [id, userId]);
    } catch (error) {
      console.error('Error deleting transaction:', error);
      throw error;
    }
  }

  async getBalance(userId: number): Promise<number> {
    const db = await this.getDB();
    const query = `
      SELECT 
        SUM(CASE WHEN status2210010 = 'masuk' THEN uang2210010 ELSE 0 END) as total_masuk,
        SUM(CASE WHEN status2210010 = 'keluar' THEN uang2210010 ELSE 0 END) as total_keluar
      FROM kas
      WHERE user_id2210010 = ?;
    `;

    try {
      const results = await db.executeSql(query, [userId]);
      const row = results[0].rows.item(0);
      const totalMasuk = row.total_masuk || 0;
      const totalKeluar = row.total_keluar || 0;
      return totalMasuk - totalKeluar;
    } catch (error) {
      console.error('Error getting balance:', error);
      throw error;
    }
  }

  async getBalanceDetails(userId: number): Promise<{
    totalMasuk: number;
    totalKeluar: number;
    saldo: number;
  }> {
    const db = await this.getDB();
    const query = `
      SELECT 
        COALESCE(SUM(CASE WHEN status2210010 = 'masuk' THEN uang2210010 ELSE 0 END), 0) as total_masuk,
        COALESCE(SUM(CASE WHEN status2210010 = 'keluar' THEN uang2210010 ELSE 0 END), 0) as total_keluar
      FROM kas
      WHERE user_id2210010 = ?;
    `;

    try {
      const results = await db.executeSql(query, [userId]);
      const row = results[0].rows.item(0);
      const totalMasuk = row.total_masuk || 0;
      const totalKeluar = row.total_keluar || 0;
      const saldo = totalMasuk - totalKeluar;
      
      return {
        totalMasuk,
        totalKeluar,
        saldo,
      };
    } catch (error) {
      console.error('Error getting balance details:', error);
      throw error;
    }
  }

  // User methods
  async registerUser(user: {
    username2210010: string;
    email2210010: string;
    password2210010: string;
    nama2210010: string;
  }): Promise<number> {
    const db = await this.getDB();
    const query = `
      INSERT INTO users (username2210010, email2210010, password2210010, nama2210010)
      VALUES (?, ?, ?, ?);
    `;

    try {
      const result = await db.executeSql(query, [
        user.username2210010,
        user.email2210010,
        user.password2210010,
        user.nama2210010,
      ]);

      return result[0].insertId;
    } catch (error) {
      console.error('Error registering user:', error);
      throw error;
    }
  }

  async getUserByUsername(username: string): Promise<any | null> {
    const db = await this.getDB();
    const query = `SELECT * FROM users WHERE username2210010 = ?;`;

    try {
      const results = await db.executeSql(query, [username]);
      if (results[0].rows.length > 0) {
        return results[0].rows.item(0);
      }
      return null;
    } catch (error) {
      console.error('Error getting user:', error);
      throw error;
    }
  }

  async getUserByEmail(email: string): Promise<any | null> {
    const db = await this.getDB();
    const query = `SELECT * FROM users WHERE email2210010 = ?;`;

    try {
      const results = await db.executeSql(query, [email]);
      if (results[0].rows.length > 0) {
        return results[0].rows.item(0);
      }
      return null;
    } catch (error) {
      console.error('Error getting user:', error);
      throw error;
    }
  }

  async getUserById(id: number): Promise<any | null> {
    const db = await this.getDB();
    const query = `SELECT id2210010, username2210010, email2210010, nama2210010, foto_profil2210010 FROM users WHERE id2210010 = ?;`;

    try {
      const results = await db.executeSql(query, [id]);
      if (results[0].rows.length > 0) {
        return results[0].rows.item(0);
      }
      return null;
    } catch (error) {
      console.error('Error getting user:', error);
      throw error;
    }
  }

  async updateUser(
    id: number,
    userData: {
      nama2210010?: string;
      email2210010?: string;
      username2210010?: string;
      foto_profil2210010?: string | null;
    }
  ): Promise<void> {
    const db = await this.getDB();
    const updates: string[] = [];
    const values: any[] = [];

    if (userData.nama2210010 !== undefined) {
      updates.push('nama2210010 = ?');
      values.push(userData.nama2210010);
    }
    if (userData.email2210010 !== undefined) {
      updates.push('email2210010 = ?');
      values.push(userData.email2210010);
    }
    if (userData.username2210010 !== undefined) {
      updates.push('username2210010 = ?');
      values.push(userData.username2210010);
    }
    if (userData.foto_profil2210010 !== undefined) {
      updates.push('foto_profil2210010 = ?');
      values.push(userData.foto_profil2210010 || null);
    }

    if (updates.length === 0) {
      return;
    }

    values.push(id);
    const query = `UPDATE users SET ${updates.join(', ')} WHERE id2210010 = ?;`;

    try {
      await db.executeSql(query, values);
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }
}

export const databaseService = new DatabaseService();

