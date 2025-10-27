describe('Fluxo de Autenticação Completo (E2E) - Modo Apresentação', () => {

  it('deve logar com sucesso, ver o dashboard e fazer logout', () => {
    
    // 1. Abrir a aplicação
    cy.visit('http://localhost:3000/index.html');

    // 2. Verificar a tela de login
    cy.get('#view-login').should('be.visible');
    cy.get('#view-dashboard').should('not.be.visible');

    // 3. Digitar o e-mail (devagar)
    cy.wait(1000); // Pausa 1s antes de começar
    cy.get('[data-testid="input-login-email"]')
      .type('user1@teste.com', { delay: 100 }); // 100ms por tecla

    // 4. Digitar a senha (devagar)
    cy.wait(1000); // Pausa 1s
    cy.get('[data-testid="input-login-password"]')
      .type('1234', { delay: 150 }); // 150ms por tecla

    // 5. Clicar em "Entrar"
    cy.wait(1500); // Pausa 1.5s para a audiência ver o formulário preenchido
    cy.get('[data-testid="btn-login"]').click();

    // O Cypress já espera o login (300ms) e a renderização (JS)
    // Mas vamos adicionar uma pausa para a audiência "absorver" a tela

    // 6. Verificar se a tela de login desapareceu
    cy.get('#view-login').should('not.be.visible');
    
    // 7. Verificar se o Dashboard apareceu (e os cards)
    cy.wait(1500); // Pausa 1.5s para ver o dashboard
    cy.get('#view-dashboard').should('be.visible');
    cy.get('#stat-total-events').should('contain', '6');

    // 8. Verificar a mensagem de "Bem-vindo"
    cy.get('#user-info').should('contain', 'Bem-vindo, user1');

    // 9. Clicar em "Sair"
    cy.wait(2000); // Pausa 2s para mostrar que o login foi completo
    cy.get('#btn-logout').click();

    // 10. Verificar se a tela de login reapareceu
    cy.wait(1000); // Pausa 1s para ver a tela de login novamente
    cy.get('#view-login').should('be.visible');
    cy.get('#view-dashboard').should('not.be.visible');
  });
});