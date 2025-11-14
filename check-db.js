const mongoose = require('mongoose');

const MONGODB_URI = 'mongodb+srv://locoxloco02_db_user:yspsWA0lAu8SNWzr@selogistica.q9kcevz.mongodb.net/?retryWrites=true&w=majority&appName=SELOGISTICA';

mongoose.connect(MONGODB_URI)
  .then(async () => {
    console.log('✅ Conectado a MongoDB');

    const ClienteSchema = new mongoose.Schema({
      nombre: String,
      email: String,
      telefono: String,
      cedula: String,
      direccion: String,
      activo: Boolean,
      segmento: String
    }, { timestamps: true, strict: false });

    const Cliente = mongoose.model('Cliente', ClienteSchema);

    const clientes = await Cliente.find().limit(5).sort({ createdAt: -1 });
    console.log('\nÚltimos 5 clientes registrados:');
    clientes.forEach((c, idx) => {
      console.log(`\n${idx + 1}. ${c.nombre}`);
      console.log(`   Email: ${c.email}`);
      console.log(`   Cédula: ${c.cedula || 'NO GUARDADA'}`);
      console.log(`   Teléfono: ${c.telefono || 'NO GUARDADO'}`);
      console.log(`   Dirección: ${c.direccion || 'NO GUARDADA'}`);
      console.log(`   Activo: ${c.activo}`);
    });

    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Error:', err.message);
    process.exit(1);
  });
