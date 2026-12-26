xargs -P4 -d '\n' -I{} bash -c 'set -- {}; a=(); while [[ $1 == *=* ]];do a+=($1);shift;done; env ${a[@]} bash /tmp/w/try.sh $1 $2 4'
