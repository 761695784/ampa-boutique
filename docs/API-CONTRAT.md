# Contrat d'API entre Laravel (back-office) et Next.js (site public)

Le site Next.js lit le catalogue depuis l'API Laravel. Il ne calcule aucun prix lui-même :
chaque combinaison **coloris × formule × taille** arrive avec son prix (FCFA, entier) et sa disponibilité.
Le front en déduit le prix d'appel, les coloris visibles et les tailles proposées (voir `lib/catalog.ts`).

Toutes les routes sont publiques, en lecture seule, et répondent en JSON. Le format `{ "data": … }`
(API Resources de Laravel) est accepté, tout comme un tableau nu.

## `GET /api/products`

Renvoie les articles **publiés** uniquement. Les brouillons et les articles masqués ne doivent pas sortir.
Si `published: false` est présent, le front l'ignore de toute façon.

```json
{
  "data": [
    {
      "slug": "costume-croise-bleu-marine",
      "name": "Costume croisé bleu marine",
      "reference": "AMPA-C-0007",
      "category": "costumes",
      "collectionTag": "croises",
      "collectionLabel": "Costumes croisés",
      "description": "…",
      "image": "https://admin.ampa-boutique.com/media/ampa-c-0007-1.jpg",
      "url": "https://ampa-boutique.com/produit/costume-croise-bleu-marine",
      "onOrderDelay": "10 à 15 jours",
      "colors": [
        { "id": "12", "name": "Bleu marine", "hex": "#1E2A4A",
          "image": "https://admin.ampa-boutique.com/media/ampa-c-0007-1.jpg",
          "images": ["…/ampa-c-0007-1.jpg", "…/ampa-c-0007-2.jpg"] }
      ],
      "formulas": [
        { "id": "1", "label": "3 pièces", "description": "Veste, pantalon et gilet" },
        { "id": "2", "label": "2 pièces" },
        { "id": "5", "label": "Gilet seul" }
      ],
      "variants": [
        { "color": "12", "formula": "1", "size": "50", "price": 135000, "availability": "in_stock" },
        { "color": "12", "formula": "1", "size": "52", "price": 135000, "availability": "on_order" },
        { "color": "12", "formula": "5", "size": "50", "price": 30000,  "availability": "in_stock" }
      ],
      "sizes": [],
      "price": null,
      "availability": "to-confirm"
    }
  ]
}
```

### Champs

| Champ | Règle |
|---|---|
| `slug` | Figé dès la première mise en ligne. |
| `reference` | Toujours la référence **AMPA-…**, jamais le code fournisseur. |
| `category` | `costumes` ou `manteaux`. |
| `collectionTag` | Un des tags du front : `croises`, `deux-trois-pieces`, `smokings-gala`, `safari-sahelien`, `manteaux-blazers`, `chemises-accessoires`. |
| `image`, `colors[].image`, `colors[].images` | URLs absolues vers `public/media` (photos renommées, aucun code fournisseur dans le nom). |
| `colors[].id`, `formulas[].id` | Identifiants en chaîne. Les variantes y font référence. |
| `formulas` | **Dans l'ordre du back-office.** La première formule qui a des combinaisons commandables est la formule principale (prix d'appel et présélection). |
| `variants[].price` | Entier en FCFA, ou `null` si le prix n'est pas validé. |
| `variants[].availability` | `in_stock` (Disponible à Dakar), `on_order` (Sur commande) ou `unavailable`. |
| `onOrderDelay` | Délai affiché à côté de « Sur commande ». |
| `sizes`, `price`, `availability` | Champs de synthèse. Le front les **recalcule** à partir des variantes ; Laravel peut envoyer `[]`, `null` et `"to-confirm"`. |
| `fabric`, `cut`, `subtitle`, `badge`, `highlights`, `care`, `unhemmedNote`, `featured` | Facultatifs (textes du vendeur). |

Règles appliquées côté front (identiques au back-office) :
- une combinaison sans prix, ou `unavailable`, ne peut pas être commandée ;
- un coloris sans aucune combinaison commandable n'est pas affiché ;
- un article sans coloris visible ni prix validé n'est pas affiché (404 sur sa fiche).

## `GET /api/settings`

```json
{ "data": { "whatsappNumber": "221784211649", "onOrderDelay": "10 à 15 jours" } }
```

`whatsappNumber` : le numéro unique réglé dans le back-office. Les espaces et le `+` sont tolérés.

## Rafraîchissement du site : `POST {SITE_URL}/api/revalidate`

Le site met le catalogue en cache 5 minutes. Pour qu'un changement soit visible tout de suite,
Laravel appelle cette route après chaque enregistrement (produit, coloris, prix, disponibilité,
formule, réglages) :

```
POST https://ampa-boutique.com/api/revalidate
Authorization: Bearer <REVALIDATE_SECRET>
```

Le secret est le même dans les deux `.env`. Réponse : `{ "revalidated": true }`, ou 401 si le secret est faux.
Un échec de cet appel ne doit jamais bloquer l'enregistrement dans l'admin : au pire, le site se met à jour
au bout de 5 minutes.

## CORS

Le front lit l'API **côté serveur** : aucun CORS n'est nécessaire pour ces routes.
