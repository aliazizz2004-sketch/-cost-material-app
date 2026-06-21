import urllib.request
import urllib.parse
import re
import os
import json
import time

materials_info = []

with open('cost-material-app/data/materials.js', 'r', encoding='utf-8') as f:
    content = f.read()

# match id: x, nameEN: "name"
matches = re.finditer(r'id:\s*(\d+),\s*nameEN:\s*"([^"]+)"', content)
for m in matches:
    materials_info.append({"id": m.group(1), "name": m.group(2)})

print(f"Parsed {len(materials_info)} materials.")

def search_ddg_image(query):
    try:
        url = "https://html.duckduckgo.com/html/?q=" + urllib.parse.quote(query + " material construction photo")
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        html = urllib.request.urlopen(req).read().decode('utf-8')
        
        # In duckduckgo html, image results aren't directly available, web results are.
        # Wait, if we use a different search or an API?
        # Let's search Wikipedia API instead. It gives exact photos.
        wiki_url = "https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&format=json&piprop=original&titles=" + urllib.parse.quote(query)
        w_req = urllib.request.Request(wiki_url, headers={'User-Agent': 'Mozilla/5.0'})
        w_res = urllib.request.urlopen(w_req).read().decode('utf-8')
        w_data = json.loads(w_res)
        pages = w_data['query']['pages']
        for p_id, p_info in pages.items():
            if 'original' in p_info:
                return p_info['original']['source']
    except Exception as e:
        print(e)
    return None

import ssl
ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

def fetch_image(url, dest):
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
        with urllib.request.urlopen(req, context=ctx, timeout=10) as response, open(dest, 'wb') as out_file:
            data = response.read()
            out_file.write(data)
        return True
    except Exception as e:
        print(f"Error fetching {url}: {e}")
        return False

# Pexels API key or Unsplash? We don't have one here. I will use Wikimedia Commons API directly.
# Let's write a better Wikimedia Commons search function.
# Action: query
# list: search
# srsearch: query
def search_wikimedia(query):
    try:
        search_url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(query)}&srnamespace=6&format=json&utf8="
        req = urllib.request.Request(search_url, headers={'User-Agent': 'Mozilla/5.0'})
        res = urllib.request.urlopen(req).read().decode('utf-8')
        data = json.loads(res)
        if data['query']['search']:
            title = data['query']['search'][0]['title']
            # Get image url
            img_url_req = f"https://commons.wikimedia.org/w/api.php?action=query&titles={urllib.parse.quote(title)}&prop=imageinfo&iiprop=url&format=json"
            ireq = urllib.request.Request(img_url_req, headers={'User-Agent': 'Mozilla/5.0'})
            ires = urllib.request.urlopen(ireq).read().decode('utf-8')
            idata = json.loads(ires)
            pages = idata['query']['pages']
            for p_id, p_info in pages.items():
                if 'imageinfo' in p_info:
                    return p_info['imageinfo'][0]['url']
    except Exception as e:
        pass
    return None

os.makedirs('cost-material-app/assets/materials', exist_ok=True)

import json
for m in materials_info:
    name = m['name']
    id = m['id']
    dest = f"cost-material-app/assets/materials/m_{id}.jpg"
    print(f"[{id}/{len(materials_info)}] Searching for {name} ...")
    
    # Try generic names first to get better images
    query = name
    if "OPC" in name: query = "Portland Cement bag"
    elif "White Cement" in name: query = "White Portland cement"
    elif "Bourk" in name: query = "Gypsum plaster powder"
    elif "Ytong" in name: query = "Autoclaved aerated concrete block"
    elif "C30" in name or "C25" in name: query = "Concrete mixer truck"
    elif "Rebar" in name: query = "Steel reinforcement bar"
    elif "Block" in name: query = "Concrete masonry unit"
    elif "Red Clay Brick" in name: query = "Red clay brick"
    elif "Fire Brick" in name: query = "Fire brick"
    elif "Gravel" in name: query = "Gravel"
    elif "Sand" in name: query = "Construction sand"
    elif "Ceramic" in name: query = "Ceramic floor tile"
    elif "Porcelain" in name: query = "Porcelain tile"
    elif "Marble" in name: query = "Marble flooring"
    elif "Granite" in name: query = "Granite slab"
    elif "Gypsum Board" in name: query = "Drywall"
    elif "Float Glass" in name: query = "Float glass"
    elif "Internal" in name and "Door" in name: query = "Interior wooden door"
    elif "Security Door" in name: query = "Steel security door"
    elif "Tank" in name: query = "Plastic water tank"
    elif "Cable" in name: query = "Electrical copper cable insulated"
    elif "Insulation" in name: query = "Thermal insulation material"
    elif "Membrane" in name: query = "Bituminous waterproofing membrane"
        
    img_url = search_wikimedia(query)
    if not img_url:
        # fallback simple
        clean = name.split("(")[0].strip()
        img_url = search_wikimedia(clean + " construction")
        
    if img_url:
        print(f"Found: {img_url}")
        success = fetch_image(img_url, dest)
        if success:
            print(f"Saved to {dest}")
        else:
            print("Failed to save.")
    else:
        print(f"Not found for {name}.")
    
    time.sleep(0.5)

