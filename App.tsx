
import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
  ScrollView,
} from 'react-native';


type Categorie = 'Cours' | 'Transport' | 'Vie';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

const depensesInitiales: Depense[] = [
  {
    id: 1,
    libelle: 'Cahier',
    montant: 35,
    categorie: 'Cours',
    validee: true,
  },
  {
    id: 2,
    libelle: 'Transport',
    montant: 20,
    categorie: 'Transport',
    validee: false,
  },
  {
    id: 3,
    libelle: 'Livre',
    montant: 120,
    categorie: 'Cours',
    validee: true,
  },
  {
    id: 4,
    libelle: 'Café',
    montant: 15,
    categorie: 'Vie',
    validee: false,
  },
];
const BUDGET = 200;
export default function App() {
  
  const [depenses, setDepenses] = useState<Depense[]>(
    depensesInitiales
  );


  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [categorie, setCategorie] =
    useState<Categorie>('Cours');

  
  const [message, setMessage] = useState('');

  
  const [idModification, setIdModification] =
    useState<number | null>(null);

  
  const [filtre, setFiltre] = useState<
    'Toutes' | 'En attente'
  >('Toutes');


  const prochainId = useRef(5);

  

  const reinitialiserFormulaire = () => {
    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setMessage('');
    setIdModification(null);
  };

  

  const validerFormulaire = (): boolean => {
    const nom = libelle.trim();

    if (nom === '') {
      setMessage('Veuillez saisir un libellé.');
      return false;
    }

    if (montant.trim() === '') {
      setMessage('Veuillez saisir un montant.');
      return false;
    }

    const valeur = montant.trim();

    if (!/^\d+([.,]\d{1,2})?$/.test(valeur)) {
      setMessage(
        'Montant invalide : deux chiffres après la virgule maximum.'
      );
      return false;
    }

    const prix = Number(valeur.replace(',', '.'));

    if (!Number.isFinite(prix) || prix <= 0) {
      setMessage(
        'Le montant doit être supérieur à zéro.'
      );
      return false;
    }

    setMessage('');
    return true;
  };

  

  const enregistrerDepense = () => {
    if (!validerFormulaire()) {
      return;
    }

    const nouvelleValeur = {
      libelle: libelle.trim(),
      montant: Number(montant.trim().replace(',', '.')),
      categorie: categorie,
    };

    if (idModification !== null) {
      setDepenses(avant =>
        avant.map(depense =>
          depense.id === idModification
            ? { ...depense, ...nouvelleValeur }
            : depense
        )
      );
    } else {
      const nouvelleDepense: Depense = {
        id: prochainId.current,
        ...nouvelleValeur,
        validee: false,
      };

      prochainId.current++;

      setDepenses(avant => [
        ...avant,
        nouvelleDepense,
      ]);
    }

    reinitialiserFormulaire();
  };

 

  const changerStatut = (id: number) => {
    setDepenses(avant =>
      avant.map(depense =>
        depense.id === id
          ? { ...depense, validee: !depense.validee }
          : depense
      )
    );
  };

 
  const supprimerDepense = (id: number) => {
    setDepenses(avant =>
      avant.filter(depense => depense.id !== id)
    );

    if (idModification === id) {
      reinitialiserFormulaire();
    }
  };

 
  const modifierDepense = (depense: Depense) => {
    setLibelle(depense.libelle);
    setMontant(String(depense.montant));
    setCategorie(depense.categorie);
    setIdModification(depense.id);
    setMessage('');
  };

  
  const total = depenses.reduce(
    (somme, depense) => somme + depense.montant,
    0
  );

  const totalValide = depenses
    .filter(depense => depense.validee)
    .reduce(
      (somme, depense) => somme + depense.montant,
      0
    );

  const totalAttente = depenses
    .filter(depense => !depense.validee)
    .reduce(
      (somme, depense) => somme + depense.montant,
      0
    );

  const budgetRestant = BUDGET - total;

 

  const depensesVisibles = depenses.filter(depense =>
    filtre === 'Toutes' ? true : !depense.validee
  );

 
  const renderDepense = ({ item }: { item: Depense }) => (
    <View style={styles.carte}>
      <View style={styles.infos}>
        <Text style={styles.nom}>{item.libelle}</Text>

        <Text style={styles.montant}>
          {item.montant.toFixed(2)} MAD
        </Text>

        <Text style={styles.categorie}>
          Catégorie : {item.categorie}
        </Text>

        <Text
          style={[
            styles.statut,
            item.validee
              ? styles.validee
              : styles.attente,
          ]}
        >
          {item.validee ? 'Validée' : 'En attente'}
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={styles.boutonValider}
          onPress={() => changerStatut(item.id)}
        >
          <Text style={styles.texteBouton}>
            {item.validee ? 'Annuler validation' : 'Valider'}
          </Text>
        </Pressable>

        <Pressable
          style={styles.boutonModifier}
          onPress={() => modifierDepense(item)}
        >
          <Text style={styles.texteBouton}>Modifier</Text>
        </Pressable>

        <Pressable
          style={styles.boutonSupprimer}
          onPress={() => supprimerDepense(item.id)}
        >
          <Text style={styles.texteBouton}>Supprimer</Text>
        </Pressable>
      </View>
    </View>
  );

   return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contenu}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.titre}>CampusBudget</Text>

      <Text style={styles.sousTitre}>
        Gestion des dépenses du semestre
      </Text>

     

      <View style={styles.statistiques}>
        <Text style={styles.titreSection}>
          Résumé du budget
        </Text>

        <Text style={styles.stat}>
          Nombre de dépenses : {depenses.length}
        </Text>

        <Text style={styles.stat}>
          Total : {total.toFixed(2)} MAD
        </Text>

        <Text style={styles.stat}>
          Montant validé : {totalValide.toFixed(2)} MAD
        </Text>

        <Text style={styles.stat}>
          Montant en attente : {totalAttente.toFixed(2)} MAD
        </Text>

        <Text
          style={[
            styles.budget,
            budgetRestant < 0
              ? styles.depassement
              : styles.restant,
          ]}
        >
          {budgetRestant < 0
            ? `Budget dépassé de ${Math.abs(budgetRestant).toFixed(2)} MAD`
            : `Budget restant : ${budgetRestant.toFixed(2)} MAD`}
        </Text>
      </View>

     

      <View style={styles.formulaire}>
        <Text style={styles.titreSection}>
          {idModification !== null
            ? 'Modifier une dépense'
            : 'Ajouter une dépense'}
        </Text>

        <Text style={styles.label}>Libellé</Text>

        <TextInput
          style={styles.input}
          placeholder="Ex : Cahier"
          value={libelle}
          onChangeText={setLibelle}
        />

        <Text style={styles.label}>Montant (MAD)</Text>

        <TextInput
          style={styles.input}
          placeholder="Ex : 35"
          value={montant}
          onChangeText={setMontant}
          keyboardType="decimal-pad"
        />

        <Text style={styles.label}>Catégorie</Text>

        <View style={styles.categories}>
          {(['Cours', 'Transport', 'Vie'] as Categorie[]).map(
            cat => (
              <Pressable
                key={cat}
                style={[
                  styles.boutonCategorie,
                  categorie === cat &&
                    styles.categorieActive,
                ]}
                onPress={() => setCategorie(cat)}
              >
                <Text
                  style={[
                    styles.texteCategorie,
                    categorie === cat &&
                      styles.texteCategorieActive,
                  ]}
                >
                  {cat}
                </Text>
              </Pressable>
            )
          )}
        </View>

        {message !== '' && (
          <Text style={styles.erreur}>{message}</Text>
        )}

        <Pressable
          style={styles.boutonPrincipal}
          onPress={enregistrerDepense}
        >
          <Text style={styles.textePrincipal}>
            {idModification !== null
              ? 'Enregistrer'
              : 'Ajouter'}
          </Text>
        </Pressable>

        {idModification !== null && (
          <Pressable
            style={styles.boutonAnnuler}
            onPress={reinitialiserFormulaire}
          >
            <Text style={styles.texteBouton}>
              Annuler
            </Text>
          </Pressable>
        )}
      </View>

       <Text style={styles.titreSection}>
        Liste des dépenses
      </Text>

      <View style={styles.filtres}>
        <Pressable
          style={[
            styles.boutonFiltre,
            filtre === 'Toutes' && styles.filtreActif,
          ]}
          onPress={() => setFiltre('Toutes')}
        >
          <Text style={styles.texteBouton}>Toutes</Text>
        </Pressable>

        <Pressable
          style={[
            styles.boutonFiltre,
            filtre === 'En attente' && styles.filtreActif,
          ]}
          onPress={() => setFiltre('En attente')}
        >
          <Text style={styles.texteBouton}>
            En attente
          </Text>
        </Pressable>
      </View>

     

      {depensesVisibles.length === 0 ? (
        <Text style={styles.vide}>
          {depenses.length === 0
            ? 'Aucune dépense enregistrée.'
            : 'Aucune dépense en attente.'}
        </Text>
      ) : (
        <FlatList
          data={depensesVisibles}
          renderItem={renderDepense}
          keyExtractor={item => item.id.toString()}
          scrollEnabled={false}
        />
      )}

    </ScrollView>
  );
}



const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F6FA',
  },

  contenu: {
    padding: 18,
    paddingBottom: 35,
  },

  titre: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#003366',
    textAlign: 'center',
    marginTop: 35,
  },

  sousTitre: {
    textAlign: 'center',
    color: '#566278',
    marginBottom: 20,
    marginTop: 5,
  },

  statistiques: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    elevation: 2,
  },

  titreSection: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#003366',
    marginBottom: 12,
    marginTop: 10,
  },

  stat: {
    fontSize: 15,
    color: '#333333',
    marginBottom: 9,
  },

  budget: {
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 8,
  },

  restant: {
    color: '#16803C',
  },

  depassement: {
    color: '#C00000',
  },

  formulaire: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 22,
    elevation: 2,
  },

  label: {
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 6,
    marginTop: 10,
  },

  input: {
    borderWidth: 1,
    borderColor: '#C9D2DF',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    backgroundColor: '#FFFFFF',
  },

  categories: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 7,
    marginTop: 5,
    marginBottom: 12,
  },

  boutonCategorie: {
    flex: 1,
    padding: 10,
    borderWidth: 1,
    borderColor: '#003366',
    borderRadius: 8,
    alignItems: 'center',
  },

  categorieActive: {
    backgroundColor: '#003366',
  },

  texteCategorie: {
    color: '#003366',
    fontWeight: 'bold',
    fontSize: 12,
  },

  texteCategorieActive: {
    color: '#FFFFFF',
  },

  erreur: {
    color: '#C00000',
    marginVertical: 10,
    fontWeight: 'bold',
  },

  boutonPrincipal: {
    backgroundColor: '#003366',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },

  textePrincipal: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },

  boutonAnnuler: {
    backgroundColor: '#68778A',
    padding: 11,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 9,
  },

  filtres: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 15,
  },

  boutonFiltre: {
    flex: 1,
    backgroundColor: '#68778A',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },

  filtreActif: {
    backgroundColor: '#003366',
  },

  carte: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
    elevation: 2,
  },

  infos: {
    marginBottom: 12,
  },

  nom: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#003366',
    marginBottom: 5,
  },

  montant: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
  },

  categorie: {
    color: '#566278',
    marginTop: 5,
  },

  statut: {
    fontWeight: 'bold',
    marginTop: 7,
  },

  validee: {
    color: '#16803C',
  },

  attente: {
    color: '#C00000',
  },

  actions: {
    gap: 8,
  },

  boutonValider: {
    backgroundColor: '#16803C',
    padding: 10,
    borderRadius: 7,
    alignItems: 'center',
  },

  boutonModifier: {
    backgroundColor: '#D18B00',
    padding: 10,
    borderRadius: 7,
    alignItems: 'center',
  },

  boutonSupprimer: {
    backgroundColor: '#C00000',
    padding: 10,
    borderRadius: 7,
    alignItems: 'center',
  },

  texteBouton: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  vide: {
    textAlign: 'center',
    color: '#566278',
    marginTop: 25,
    marginBottom: 25,
  },
});
