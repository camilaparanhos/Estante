const colecaoAvaliacoes = () => db.collection('avaliacoes');

let encerrarObservacao = null;

function observarAvaliacoes(aoMudar, aoFalhar) {
  pararObservacao();
  encerrarObservacao = colecaoAvaliacoes().onSnapshot(
    (resultado) => {
      aoMudar(resultado.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    },
    aoFalhar
  );
}

function pararObservacao() {
  if (encerrarObservacao) {
    encerrarObservacao();
    encerrarObservacao = null;
  }
}

function publicarAvaliacao(livroId, nota, comentario) {
  const usuario = auth.currentUser;
  return colecaoAvaliacoes().doc(livroId + '_' + usuario.uid).set({
    livroId: String(livroId),
    uid: usuario.uid,
    email: usuario.email,
    nota: Number(nota),
    comentario: comentario,
    criadoEm: firebase.firestore.FieldValue.serverTimestamp()
  });
}

function apagarAvaliacao(idDocumento) {
  return colecaoAvaliacoes().doc(idDocumento).delete();
}

async function apagarAvaliacoesDoLivro(livroId) {
  const resultado = await colecaoAvaliacoes().where('livroId', '==', String(livroId)).get();
  const lote = db.batch();
  resultado.docs.forEach((doc) => lote.delete(doc.ref));
  await lote.commit();
}
