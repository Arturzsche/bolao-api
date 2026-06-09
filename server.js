const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// NÃO SE ESQUEÇA DE COLAR AQUI O SEU LINK DE LIGAÇÃO DO MONGODB ATLAS:
const MONGO_URI = "mongodb://admin:wiki12345@ac-kqitcbe-shard-00-00.rjphkuy.mongodb.net:27017,ac-kqitcbe-shard-00-01.rjphkuy.mongodb.net:27017,ac-kqitcbe-shard-00-02.rjphkuy.mongodb.net:27017/?ssl=true&replicaSet=atlas-7nguvd-shard-0&authSource=admin&appName=Cluster-Wiki-Manutencao"; 

const app = express();
app.use(cors());
app.use(express.json());

// 1. Liga à sua base de dados MongoDB
mongoose.connect(MONGO_URI)
    .then(() => console.log('Conectado ao MongoDB com Sucesso!'))
    .catch(err => console.error('Erro ao conectar ao MongoDB:', err));

// 2. Cria a estrutura (molde) de como os dados são guardados
const UserSchema = new mongoose.Schema({
    name: String,
    pin: String,
    role: String,
    jogos: Object
});
const User = mongoose.model('User', UserSchema);

// ==========================================
// AS TAIS "ROTAS" (Janelas de Atendimento)
// ==========================================

// ROTA 1: Responsável por fazer o Login ou Registar um novo participante
app.post('/login', async (req, res) => {
    const { name, pin } = req.body;
    let user = await User.findOne({ name });
    
    if (user) {
        if (user.pin === pin) res.json({ success: true, user });
        else res.json({ success: false, message: "PIN incorreto!" });
    } else {
        user = await User.create({ name, pin, role: "player", jogos: {} });
        res.json({ success: true, user });
    }
});

// ROTA 2: Responsável por devolver os palpites de APENAS UMA pessoa (para carregar na ficha)
app.get('/palpites/:name', async (req, res) => {
    const user = await User.findOne({ name: req.params.name });
    res.json(user ? user.jogos : {});
});

// ROTA 3: Responsável por receber os palpites do telemóvel e guardar na Base de Dados
app.post('/salvar', async (req, res) => {
    const { name, jogos } = req.body;
    await User.updateOne({ name }, { $set: { jogos } });
    res.json({ success: true });
});

// ROTA 4 (A QUE FALTAVA!): Responsável por devolver TODOS os participantes para montar a Classificação
app.get('/users', async (req, res) => {
    const users = await User.find();
    res.json(users);
});

// ==========================================

// 3. Liga o Servidor
app.listen(3000, () => console.log('Servidor do Bolão a correr na porta 3000!'));