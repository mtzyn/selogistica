import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function testConnection() {
  try {
    console.log('Intentando conectar a MongoDB...');

    await mongoose.connect(process.env.MONGODB_URI);

    console.log('✅ Conexión exitosa a MongoDB');
    console.log('Base de datos:', mongoose.connection.name);
    console.log('Estado:', mongoose.connection.readyState === 1 ? 'Conectado' : 'Desconectado');

    await mongoose.connection.close();
    console.log('🔌 Conexión cerrada');

  } catch (error) {
    console.error('❌ Error de conexión:', error.message);
    process.exit(1);
  }
}

testConnection();