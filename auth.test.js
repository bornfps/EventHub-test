// Importa apenas a "unidade" de lógica que queremos testar
import { authenticateUser } from './app.js';

// Descreve o conjunto de testes
describe('authenticateUser (Lógica de Login)', () => {

  // Cenário 1: Login com credenciais válidas
  test('deve conceder acesso com credenciais válidas', async () => {
    // Simula o login
    const user = await authenticateUser('user1@teste.com', '1234');
    
    // O que esperamos?
    // 100% de sucesso
    expect(user).toBeDefined();
    expect(user.id).toBe(1);
    expect(user.email).toBe('user1@teste.com');
  });

  // Cenário 2: Login com senha incorreta
  test('deve rejeitar com senha incorreta', async () => {
    // O .rejects.toThrow() captura o erro
    await expect(
      authenticateUser('user1@teste.com', 'senhaErrada')
    ).rejects.toThrow('Credenciais inválidas');
  });
  
  // Teste bônus: Usuário inexistente
  test('deve rejeitar com usuário inexistente', async () => {
    // O tratamento de erro deve ser o mesmo
    await expect(
      authenticateUser('ninguem@teste.com', '123')
    ).rejects.toThrow('Credenciais inválidas');
  });

});