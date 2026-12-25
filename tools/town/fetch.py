# Downloads the Overture Maps extracts that build.py turns into public/town.json.
# pip install pyarrow shapely · python fetch.py <folder> · python build.py <folder> ../../public/town.json
import json,os,sys
import pyarrow.compute as pc,pyarrow.dataset as ds,pyarrow.fs as fs
import shapely.geometry,shapely.wkb
out=sys.argv[1];release='2026-12-16.0'
box=(7.955,49.838,8.02,49.878)
options=dict(anonymous=True,region='us-west-2')
if os.environ.get('HTTPS_PROXY'):options['proxy_options']=os.environ['HTTPS_PROXY']
if os.environ.get('SSL_CERT_FILE'):options['tls_ca_file_path']=os.environ['SSL_CERT_FILE']
s3=fs.S3FileSystem(**options);f=lambda k:pc.field('bbox',k)
inside=(f('xmin')<box[2])&(f('xmax')>box[0])&(f('ymin')<box[3])&(f('ymax')>box[1])
os.makedirs(out,exist_ok=True)
for theme,kind in [('transportation','segment'),('buildings','building'),('base','water'),('base','land_use'),('base','land'),('base','infrastructure')]:
 table=ds.dataset(f'overturemaps-us-west-2/release/{release}/theme={theme}/type={kind}/',filesystem=s3,format='parquet').to_table(filter=inside)
 rows=[dict(type='Feature',geometry=shapely.geometry.mapping(shapely.wkb.loads(r.pop('geometry'))),properties=r) for r in table.to_pylist()]
 json.dump(dict(type='FeatureCollection',features=rows),open(f'{out}/{kind}.json','w'),default=str)
 print(kind,len(rows))
