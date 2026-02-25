# ðŸ”§ S.H.I.E.L.D Platform Template Troubleshooting

## Issue: Template nÃ£o aparece em /create

### Checklist de DiagnÃ³stico

1. **Restart do S.H.I.E.L.D Platform**
   
   O S.H.I.E.L.D Platform pode precisar de restart apÃ³s adicionar novos templates:
   
   ```bash
   # Ctrl+C no terminal
   yarn start
   ```

2. **Verificar logs do backend**
   
   Procure por erros relacionados a:
   - `Failed to load template`
   - `Invalid template`
   - Path errors

3. **Testar com template simples**
   
   Se o template exemplo (`Example Node.js Template`) aparece mas o nosso nÃ£o, hÃ¡ um problema no YAML.

4. **Validar YAML**
   
   ```bash
   cd avengers/templates/microservice-template
   
   # Verificar sintaxe YAML
   python -c "import yaml; yaml.safe_load(open('template.yaml'))" 2>&1
   # OU
   node -e "require('js-yaml').load(require('fs').readFileSync('template.yaml', 'utf8'))"
   ```

5. **Check app-config.yaml**
   
   Deve ter:
   ```yaml
   catalog:
     locations:
       - type: file
         target: ../../templates/microservice-template/template.yaml
         rules:
           - allow: [Template]
   ```

### SoluÃ§Ã£o RÃ¡pida

Se nada funcionar, tente:

```bash
# 1. Parar S.H.I.E.L.D Platform (Ctrl+C)

# 2. Limpar cache
rm -rf node_modules/.cache

# 3. Reiniciar
yarn start
```

### Alternative: Simplificar Template

Temporariamente, reduza o template para o mÃ­nimo necessÃ¡rio e teste se carrega.


